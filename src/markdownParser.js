import { defaultThemeKey, themes } from './themes';

const BLOCK_START = /^(#{1,3})\s+|^>\s?|^---\s*$|^```|^\s*\|.+\|\s*$|^\s*[-*]\s+|^\s*\d+\.\s+/;

const baseSpacing = {
  paragraph: 'margin: 0 0 16px; line-height: 1.82; font-size: 15px;',
  list: 'margin: 0 0 16px; padding-left: 22px; line-height: 1.8; font-size: 15px;',
  listItem: 'margin: 4px 0;',
};

export function markdownToInlineHtml(markdown, theme = themes[defaultThemeKey]) {
  const activeTheme = theme || themes[defaultThemeKey];
  const source = String(markdown ?? '').replace(/\r\n?/g, '\n');

  if (!source.trim()) {
    return wrapArticle(
      `<p style="${paragraphStyle(activeTheme)} color: ${activeTheme.muted};">开始输入 Markdown，右侧将实时生成微信公众号排版。</p>`,
      activeTheme,
    );
  }

  const lines = source.split('\n');
  const blocks = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (!line.trim()) {
      index += 1;
      continue;
    }

    if (line.trimStart().startsWith('```')) {
      const result = readCodeBlock(lines, index, activeTheme);
      blocks.push(result.html);
      index = result.nextIndex;
      continue;
    }

    if (isTableStart(lines, index)) {
      const result = readTable(lines, index, activeTheme);
      blocks.push(result.html);
      index = result.nextIndex;
      continue;
    }

    if (/^---\s*$/.test(line.trim())) {
      blocks.push(`<hr style="border: 0; border-top: 1px solid ${activeTheme.divider}; margin: 22px 0;" />`);
      index += 1;
      continue;
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push(renderHeading(headingMatch[1].length, headingMatch[2], activeTheme));
      index += 1;
      continue;
    }

    if (/^>\s?/.test(line)) {
      const result = readQuote(lines, index, activeTheme);
      blocks.push(result.html);
      index = result.nextIndex;
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const result = readList(lines, index, 'ul', activeTheme);
      blocks.push(result.html);
      index = result.nextIndex;
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const result = readList(lines, index, 'ol', activeTheme);
      blocks.push(result.html);
      index = result.nextIndex;
      continue;
    }

    const result = readParagraph(lines, index, activeTheme);
    blocks.push(result.html);
    index = result.nextIndex;
  }

  return wrapArticle(blocks.join(''), activeTheme);
}

function wrapArticle(content, theme) {
  return `<section style="${style({
    margin: '0 auto',
    padding: '24px 20px 28px',
    'max-width': '375px',
    'background-color': theme.background,
    color: theme.text,
    'font-family': theme.bodyFont,
    'font-size': '15px',
    'line-height': '1.8',
    'word-break': 'break-word',
  })}">${content}</section>`;
}

function renderHeading(level, rawText, theme) {
  const size = level === 1 ? '22px' : level === 2 ? '18px' : '16px';
  const margin = level === 1 ? '0 0 20px' : level === 2 ? '24px 0 14px' : '20px 0 10px';
  const padding = level === 1 ? '16px 14px' : level === 2 ? '10px 12px' : '0 0 0 10px';
  const background = level === 1 ? theme.headingBackground : level === 2 ? theme.subheadingBackground : 'transparent';
  const textColor = level === 1 ? theme.headingText : level === 2 ? theme.subheadingText : theme.heading;
  const borderLeft = level === 1 ? `5px solid ${theme.headingAccent}` : level === 2 ? `4px solid ${theme.headingAccent}` : `3px solid ${theme.headingAccent}`;

  return `<section data-heading-level="${level}" style="${style({
    margin,
    padding,
    'background-color': background,
    'border-left': borderLeft,
    'border-radius': level === 3 ? '0' : '4px',
    'font-family': theme.headingFont,
    'line-height': '1.45',
  })}"><span style="${style({
    display: 'block',
    color: textColor,
    '-webkit-text-fill-color': textColor,
    'font-family': theme.headingFont,
    'font-size': size,
    'font-weight': '700',
    'line-height': '1.45',
  })}">${parseInline(rawText, theme)}</span></section>`;
}

function readQuote(lines, startIndex, theme) {
  const quoteLines = [];
  let index = startIndex;

  while (index < lines.length && /^>\s?/.test(lines[index])) {
    quoteLines.push(lines[index].replace(/^>\s?/, ''));
    index += 1;
  }

  const content = quoteLines
    .filter((item) => item.trim())
    .map((item) => `<p style="margin: 0 0 8px; line-height: 1.75;">${parseInline(item, theme)}</p>`)
    .join('');

  return {
    html: `<blockquote style="${style({
      margin: '0 0 18px',
      padding: '12px 14px',
      'background-color': theme.quoteBackground,
      'border-left': `3px solid ${theme.quoteBorder}`,
      color: theme.text,
    })}">${content}</blockquote>`,
    nextIndex: index,
  };
}

function readList(lines, startIndex, type, theme) {
  const matcher = type === 'ul' ? /^\s*[-*]\s+(.+)$/ : /^\s*\d+\.\s+(.+)$/;
  const items = [];
  let index = startIndex;

  while (index < lines.length) {
    const match = lines[index].match(matcher);
    if (!match) break;
    items.push(`<li style="${baseSpacing.listItem}">${parseInline(match[1], theme)}</li>`);
    index += 1;
  }

  return {
    html: `<${type} style="${baseSpacing.list}">${items.join('')}</${type}>`,
    nextIndex: index,
  };
}

function readParagraph(lines, startIndex, theme) {
  const paragraphLines = [];
  let index = startIndex;

  while (index < lines.length && lines[index].trim() && !BLOCK_START.test(lines[index])) {
    paragraphLines.push(lines[index].trim());
    index += 1;
  }

  return {
    html: `<p style="${paragraphStyle(theme)}">${parseInline(paragraphLines.join(' '), theme)}</p>`,
    nextIndex: index,
  };
}

function readCodeBlock(lines, startIndex, theme) {
  const language = lines[startIndex].replace(/^```/, '').trim();
  const codeLines = [];
  let index = startIndex + 1;

  while (index < lines.length && !lines[index].trimStart().startsWith('```')) {
    codeLines.push(lines[index]);
    index += 1;
  }

  const label = language ? `<div style="margin: 0 0 8px; color: ${theme.muted}; font-size: 12px;">${escapeHtml(language)}</div>` : '';

  return {
    html: `<pre style="${style({
      margin: '0 0 18px',
      padding: '14px',
      'background-color': theme.codeBackground,
      color: theme.codeText,
      'font-family': theme.codeFont,
      'font-size': '13px',
      'line-height': '1.65',
      overflow: 'auto',
      'border-radius': '4px',
      border: `1px solid ${theme.border}`,
      'white-space': 'pre-wrap',
    })}">${label}<code style="font-family: ${theme.codeFont};">${escapeHtml(codeLines.join('\n'))}</code></pre>`,
    nextIndex: index < lines.length ? index + 1 : index,
  };
}

function isTableStart(lines, index) {
  return isPipeRow(lines[index]) && index + 1 < lines.length && isTableSeparator(lines[index + 1]);
}

function readTable(lines, startIndex, theme) {
  const header = splitTableRow(lines[startIndex]);
  let index = startIndex + 2;
  const rows = [];

  while (index < lines.length && isPipeRow(lines[index])) {
    rows.push(splitTableRow(lines[index]));
    index += 1;
  }

  const headerHtml = header
    .map(
      (cell) =>
        `<th style="${style({
          padding: '9px 8px',
          'background-color': theme.tableHeader,
          color: theme.heading,
          border: `1px solid ${theme.border}`,
          'font-weight': '700',
          'text-align': 'left',
        })}">${parseInline(cell, theme)}</th>`,
    )
    .join('');

  const bodyHtml = rows
    .map((row) => {
      const cells = row
        .map(
          (cell) =>
            `<td style="${style({
              padding: '9px 8px',
              'background-color': theme.tableCell,
              color: theme.text,
              border: `1px solid ${theme.border}`,
            })}">${parseInline(cell, theme)}</td>`,
        )
        .join('');
      return `<tr style="box-shadow: ${theme.shadow};">${cells}</tr>`;
    })
    .join('');

  return {
    html: `<table style="${style({
      width: '100%',
      margin: '0 0 18px',
      'border-collapse': 'collapse',
      'font-size': '14px',
      'line-height': '1.5',
      'box-shadow': theme.shadow,
    })}"><thead style="display: table-header-group;"><tr>${headerHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>`,
    nextIndex: index,
  };
}

function isPipeRow(line) {
  return /^\s*\|.+\|\s*$/.test(line);
}

function isTableSeparator(line) {
  return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
}

function splitTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function parseInline(text, theme) {
  const codePlaceholders = [];
  let output = escapeHtml(text).replace(/`([^`]+)`/g, (_, code) => {
    const token = `@@CODE_${codePlaceholders.length}@@`;
    codePlaceholders.push(
      `<code style="${style({
        padding: '2px 5px',
        'background-color': theme.codeBackground,
        color: theme.codeText,
        'font-family': theme.codeFont,
        'font-size': '0.92em',
        'border-radius': '3px',
      })}">${code}</code>`,
    );
    return token;
  });

  output = output.replace(/\[数据:\s*([+-]?\d+(?:\.\d+)?%?)\]/g, (_, value) => {
    const normalized = value.trim();
    const color = normalized.startsWith('-') ? theme.dataDown : theme.dataUp;
    return `<span style="color: ${color}; font-weight: 700;">${normalized}</span>`;
  });

  output = output.replace(/\*\*([^*]+)\*\*/g, `<strong style="font-weight: 700; color: ${theme.accent};">$1</strong>`);
  output = output.replace(/(^|[^*])\*([^*]+)\*/g, `$1<em style="font-style: italic;">$2</em>`);

  codePlaceholders.forEach((html, index) => {
    output = output.replace(`@@CODE_${index}@@`, html);
  });

  return output;
}

function paragraphStyle(theme) {
  return `${baseSpacing.paragraph} color: ${theme.text};`;
}

function style(rules) {
  return Object.entries(rules)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${key}: ${value};`)
    .join(' ');
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
