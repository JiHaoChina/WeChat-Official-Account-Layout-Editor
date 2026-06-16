# WeChat Quant Article Typesetter Design

## Goal

Build a React 18 + Vite single-page app for writing and formatting WeChat official account articles about A-share stock and quantitative strategy topics.

The app uses a workbench layout:

- Left: Markdown editor.
- Right: live mobile-width WeChat-style preview, centered with `max-width: 375px`.
- Top: theme selector and copy button.

The copied output is the preview article HTML fragment only. It must not include `html`, `head`, or `body` tags, and all article styling must be inline `style=""` attributes so it can be pasted into the WeChat editor with styles preserved.

## Visual Direction

The product UI is utilitarian and writing-focused, not a marketing page.

The app shell should use restrained neutral styling so the selected article theme remains the visual focus. The preview phone surface is the primary visual object. Controls should be compact and stable: a native or styled theme select, a copy button, and a short status message after copying.

## Theme System

`src/themes.js` defines four theme token objects:

- `terminalDark`: black background `#0D0D0D`, body text `#E0E0E0`, quant green `#00C853`, monospace headings, dark emphasis blocks with green left border.
- `minimalWhite`: white background `#FFFFFF`, body `#333333`, accent `#1565C0`, blue `3px` quote/important left border, `1px #E0E0E0` dividers.
- `financeBlue`: content background `#F6F9FC`, title area deep blue `#0A2540`, A-share red up `#D32F2F`, green down `#388E3C`, subtle data-card shadows.
- `paperGray`: paper background `#F5F5F0`, body `#1A1A1A`, dark red key numbers `#C62828`, Georgia serif headings, system sans body, restrained research-note feel.

The theme tokens include typography, colors, spacing, borders, shadows, table styling, code styling, and semantic up/down colors.

## Components

`src/App.jsx`

- Owns the Markdown text and selected theme key.
- Renders the top toolbar, editor, and preview.
- Passes the same generated HTML to both preview and copy logic.

`src/Editor.jsx`

- Controlled textarea for Markdown input.
- Uses a monospaced editor font and stable layout.
- Does not parse Markdown.

`src/Preview.jsx`

- Receives Markdown and theme.
- Calls `markdownToInlineHtml(markdown, theme)` from `markdownParser.js`.
- Renders the result with `dangerouslySetInnerHTML` inside the 375px article preview container.

`src/CopyButton.jsx`

- Receives the final inline HTML string.
- Writes it to the clipboard as HTML where supported, with plain text fallback.
- Shows success or failure status.

`src/markdownParser.js`

- Converts supported Markdown into safe, inline-styled HTML.
- Handles headings, emphasis, quotes, dividers, tables, inline code, fenced code, ordered/unordered lists, paragraphs, and custom data tags.
- Escapes user-provided text before adding markup.
- Applies A-share up/down coloring: positive values red, negative values green.

`src/App.css`

- App shell layout only.
- Article content styles that must survive WeChat paste belong in generated inline styles, not external CSS.

## Markdown Behavior

Supported syntax:

- `#`, `##`, `###` headings.
- `**bold**`, `*italic*`.
- `>` quote blocks.
- `---` dividers.
- Pipe tables with header separator rows.
- Inline code with backticks.
- Fenced code blocks with triple backticks.
- Unordered lists using `-`.
- Ordered lists using `1.` style markers.
- Custom data tags: `[数据: +5.23%]` and `[数据: -1.05%]`.

Parsing is intentionally small and deterministic. It is not a full CommonMark implementation.

## Data Flow

1. App initializes with the sample article Markdown.
2. User edits Markdown or changes theme.
3. App derives `renderedHtml = markdownToInlineHtml(markdown, currentTheme)`.
4. Preview renders `renderedHtml`.
5. Copy button writes exactly `renderedHtml` to the clipboard.

This keeps preview and copied output consistent.

## Sample Article

The initial Markdown includes:

- Title: `本周 A 股量化策略回顾`.
- A quote block with the core view.
- A strategy return vs CSI 300 table.
- Several article paragraphs.
- A Python factor-calculation code block.
- Positive and negative data examples such as `[数据: +3.21%]` and `[数据: -1.05%]`.

## Error Handling

- Unknown or malformed Markdown is rendered as escaped paragraph text rather than failing.
- Clipboard failure reports a visible failure message and keeps the generated HTML intact.
- Empty editor content renders an unobtrusive empty state in the preview.

## Testing And Verification

Automated tests focus on parser behavior:

- Headings, emphasis, quotes, dividers, lists, tables, code, and custom data tags render correctly.
- User text is HTML-escaped.
- Positive data values are red and negative values are green.
- Generated HTML contains inline styles for article elements.

Manual/browser verification covers:

- Four themes switch correctly.
- Preview stays mobile-width with `max-width: 375px`.
- Copy button puts an HTML fragment on the clipboard.
- Copied fragment does not include `html`, `head`, or `body`.
- Desktop and narrow viewport layouts do not overflow.

## Intentional Non-Goals

- No backend.
- No user accounts or persistence.
- No external Markdown library unless the custom parser proves insufficient.
- No Tailwind.
- No external web fonts.
