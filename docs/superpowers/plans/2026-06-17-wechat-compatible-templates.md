# WeChat Compatible Templates Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add four more WeChat article templates and make heading/subheading export more resilient when pasted into the WeChat editor.

**Architecture:** Keep the existing React/Vite app structure. Extend `themes.js` with four theme tokens and add heading style metadata. Update `markdownParser.js` so Markdown headings export as WeChat-friendly `section/span` blocks instead of `h1/h2/h3`, with duplicated color declarations (`color` and `-webkit-text-fill-color`) on inner spans.

**Tech Stack:** React 18, Vite, Vitest, plain CSS, custom Markdown parser.

---

## File Structure

- Modify `src/themes.js`: add `brokerReportRed`, `dataCardGreen`, `quoteOrange`, and `deepInkBlue` templates plus heading style tokens.
- Modify `src/markdownParser.js`: change heading renderer to `section/span` blocks with WeChat-compatible inline styles.
- Modify `src/markdownParser.test.js`: add tests for no heading tags, preserved heading colors, and new templates.
- Verify `src/App.jsx`: theme selector automatically lists all templates from `themes`.

## Task 1: Parser Tests

**Files:**
- Modify: `src/markdownParser.test.js`

- [ ] **Step 1: Add failing tests**

Add assertions that:

```js
const html = markdownToInlineHtml('# 主标题\n\n## 副标题\n\n### 小标题', themes.financeBlue);
expect(html).not.toContain('<h1');
expect(html).not.toContain('<h2');
expect(html).not.toContain('<h3');
expect(html).toContain('data-heading-level="1"');
expect(html).toContain('data-heading-level="2"');
expect(html).toContain('-webkit-text-fill-color');
expect(html).toContain('display: block');
```

Add assertions that the four new theme keys exist and render without wrappers:

```js
for (const key of ['brokerReportRed', 'dataCardGreen', 'quoteOrange', 'deepInkBlue']) {
  const html = markdownToInlineHtml('## 副标题', themes[key]);
  expect(themes[key].name).toBeTruthy();
  expect(html).toContain('data-heading-level="2"');
  expect(html.toLowerCase()).not.toContain('<html');
}
```

- [ ] **Step 2: Run RED**

Run: `npm.cmd test`

Expected: tests fail because headings still use `h1/h2/h3` and new themes do not exist.

## Task 2: Theme Tokens

**Files:**
- Modify: `src/themes.js`

- [ ] **Step 1: Add heading token fields**

For existing themes, add:

- `headingBackground`
- `headingAccent`
- `headingText`
- `subheadingBackground`
- `subheadingText`

- [ ] **Step 2: Add four templates**

Add:

- `brokerReportRed`: 券商研报红
- `dataCardGreen`: 数据卡片绿
- `quoteOrange`: 公众号金句橙
- `deepInkBlue`: 深度长文墨蓝

Each theme must include the same fields as the existing themes.

## Task 3: WeChat-Compatible Heading Renderer

**Files:**
- Modify: `src/markdownParser.js`

- [ ] **Step 1: Replace `h1/h2/h3` output**

Change `renderHeading` to return:

```html
<section data-heading-level="2" style="...">
  <span style="display: block; color: ...; -webkit-text-fill-color: ...;">副标题</span>
</section>
```

- [ ] **Step 2: Keep visual hierarchy**

Level 1 should render as a strong title block. Level 2 should render as a subtitle block with left border/accent. Level 3 should render as a compact small heading.

- [ ] **Step 3: Run GREEN**

Run: `npm.cmd test`

Expected: all tests pass.

## Task 4: Browser Verification

**Files:**
- No source edits unless QA finds issues.

- [ ] **Step 1: Build**

Run: `npm.cmd run build`

Expected: Vite build succeeds.

- [ ] **Step 2: Browser QA**

Open `http://127.0.0.1:5173/` and verify:

- Theme selector contains 8 templates total.
- New templates change the preview style.
- Subtitle output in preview uses `section/span` structure with inline color and `-webkit-text-fill-color`.
- Console has no new warnings or errors.

## Commit Notes

This workspace is not a Git repository, so commit steps are skipped.
