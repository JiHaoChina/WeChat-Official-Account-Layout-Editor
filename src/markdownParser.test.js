import { describe, expect, it } from 'vitest';
import { markdownToInlineHtml } from './markdownParser';
import { themes } from './themes';

const theme = themes.financeBlue;

describe('markdownToInlineHtml', () => {
  it('renders headings, emphasis, quotes, rules, and inline code with inline styles', () => {
    const html = markdownToInlineHtml('# 标题\n\n> **核心观点** `IC`\n\n---', theme);

    expect(html).toContain('data-heading-level="1"');
    expect(html).toContain('标题');
    expect(html).toContain('<blockquote style="');
    expect(html).toContain('<strong style="');
    expect(html).toContain('<code style="');
    expect(html).toContain('<hr style="');
  });

  it('renders tables, ordered lists, unordered lists, and fenced code blocks', () => {
    const html = markdownToInlineHtml(
      '| 策略 | 收益 |\n| --- | --- |\n| 多因子 | +3.21% |\n\n- 风险控制\n- 行业中性\n\n1. 计算因子\n2. 组合回测\n\n```python\nfactor = close / close.shift(20) - 1\n```',
      theme,
    );

    expect(html).toContain('<table style="');
    expect(html).toContain('<thead style="');
    expect(html).toContain('<ul style="');
    expect(html).toContain('<ol style="');
    expect(html).toContain('<pre style="');
    expect(html).toContain('factor = close');
  });

  it('colors custom A-share data tags as red for positive and green for negative', () => {
    const html = markdownToInlineHtml('收益 [数据: +5.23%]，回撤 [数据: -1.05%]', theme);

    expect(html).toContain('color: #D32F2F');
    expect(html).toContain('color: #388E3C');
    expect(html).toContain('+5.23%');
    expect(html).toContain('-1.05%');
  });

  it('escapes raw HTML and returns an empty state for blank content', () => {
    expect(markdownToInlineHtml('<script>alert(1)</script>', theme)).not.toContain('<script>');
    expect(markdownToInlineHtml('   ', theme)).toContain('开始输入 Markdown');
  });

  it('returns an article fragment without html, head, or body wrappers', () => {
    const html = markdownToInlineHtml('# 标题', theme);

    expect(html.toLowerCase()).not.toContain('<html');
    expect(html.toLowerCase()).not.toContain('<head');
    expect(html.toLowerCase()).not.toContain('<body');
  });

  it('renders headings with WeChat-compatible section and span blocks', () => {
    const html = markdownToInlineHtml('# 主标题\n\n## 副标题\n\n### 小标题', theme);

    expect(html).not.toContain('<h1');
    expect(html).not.toContain('<h2');
    expect(html).not.toContain('<h3');
    expect(html).toContain('data-heading-level="1"');
    expect(html).toContain('data-heading-level="2"');
    expect(html).toContain('data-heading-level="3"');
    expect(html).toContain('-webkit-text-fill-color');
    expect(html).toContain('display: block');
    expect(html).toContain('副标题');
  });

  it('includes the additional WeChat templates', () => {
    for (const key of ['brokerReportRed', 'dataCardGreen', 'quoteOrange', 'deepInkBlue']) {
      const html = markdownToInlineHtml('## 副标题', themes[key]);

      expect(themes[key].name).toBeTruthy();
      expect(html).toContain('data-heading-level="2"');
      expect(html.toLowerCase()).not.toContain('<html');
      expect(html.toLowerCase()).not.toContain('<head');
      expect(html.toLowerCase()).not.toContain('<body');
    }
  });
});
