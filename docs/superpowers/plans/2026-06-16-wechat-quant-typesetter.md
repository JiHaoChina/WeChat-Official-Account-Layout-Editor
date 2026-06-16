# WeChat Quant Article Typesetter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a React 18 + Vite single-page WeChat article typesetting tool for A-share quantitative strategy articles.

**Architecture:** The app keeps Markdown text and selected theme in `App.jsx`, derives one inline-styled HTML fragment with `markdownToInlineHtml`, renders that fragment in `Preview`, and passes the same fragment to `CopyButton`. `markdownParser.js` owns parsing and inline-style generation so WeChat paste output matches the preview.

**Tech Stack:** React 18, Vite, Vitest, plain CSS, browser Clipboard API.

---

## File Structure

- Create `package.json`: scripts and dependencies.
- Create `index.html`: Vite mount page.
- Create `src/main.jsx`: React entry.
- Create `src/App.jsx`: app shell, state, toolbar, theme select.
- Create `src/Editor.jsx`: controlled Markdown textarea.
- Create `src/Preview.jsx`: mobile preview renderer.
- Create `src/CopyButton.jsx`: clipboard HTML copy with status.
- Create `src/themes.js`: four theme token definitions.
- Create `src/markdownParser.js`: safe Markdown subset to inline HTML.
- Create `src/markdownParser.test.js`: parser behavior tests.
- Create `src/App.css`: app shell layout only.
- Create `src/index.css`: browser reset and root styling.

## Task 1: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `src/main.jsx`
- Create: `src/index.css`
- Create: `src/App.css`

- [ ] **Step 1: Create minimal Vite/React package files**

Create `package.json` with:

```json
{
  "name": "wechat-quant-typesetter",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host 127.0.0.1",
    "build": "vite build",
    "preview": "vite preview --host 127.0.0.1",
    "test": "vitest run"
  },
  "dependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "vite": "^5.4.11",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "vitest": "^2.1.8"
  }
}
```

Create `index.html` with the `root` mount node and title.

- [ ] **Step 2: Create initial React entry**

Create `src/main.jsx`, `src/index.css`, and `src/App.css` so the app renders the initial workbench shell.

- [ ] **Step 3: Install dependencies**

Run: `npm install`

Expected: exits successfully and creates `node_modules` plus `package-lock.json`.

- [ ] **Step 4: Verify scaffold**

Run: `npm run build`

Expected: Vite build succeeds.

## Task 2: Parser Tests First

**Files:**
- Create: `src/themes.js`
- Create: `src/markdownParser.test.js`
- Create: `src/markdownParser.js`

- [ ] **Step 1: Write failing parser tests**

Create tests that import `markdownToInlineHtml` and assert:

```js
import { describe, expect, it } from 'vitest';
import { markdownToInlineHtml } from './markdownParser';
import { themes } from './themes';

const theme = themes.financeBlue;

describe('markdownToInlineHtml', () => {
  it('renders headings, emphasis, quotes, rules, and inline code with inline styles', () => {
    const html = markdownToInlineHtml('# 标题\n\n> **核心观点** `IC`\n\n---', theme);
    expect(html).toContain('<h1 style="');
    expect(html).toContain('标题');
    expect(html).toContain('<blockquote style="');
    expect(html).toContain('<strong style="');
    expect(html).toContain('<code style="');
    expect(html).toContain('<hr style="');
  });

  it('renders tables, ordered lists, unordered lists, and fenced code blocks', () => {
    const html = markdownToInlineHtml('| 策略 | 收益 |\n| --- | --- |\n| 多因子 | +3.21% |\n\n- 风险控制\n- 行业中性\n\n1. 计算因子\n2. 组合回测\n\n```python\nfactor = close / close.shift(20) - 1\n```', theme);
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
});
```

- [ ] **Step 2: Run tests and verify RED**

Run: `npm test`

Expected: fails because `themes.js` and `markdownParser.js` do not exist or exported functions are missing.

- [ ] **Step 3: Implement theme tokens and parser**

Create `src/themes.js` with four theme objects and `src/markdownParser.js` with a deterministic parser that escapes text, groups blocks, applies inline styles, and colors `[数据: ...]`.

- [ ] **Step 4: Run tests and verify GREEN**

Run: `npm test`

Expected: all parser tests pass.

## Task 3: React Components

**Files:**
- Create: `src/Editor.jsx`
- Create: `src/Preview.jsx`
- Create: `src/CopyButton.jsx`
- Modify: `src/App.jsx`
- Modify: `src/App.css`

- [ ] **Step 1: Implement controlled editor**

Create `Editor.jsx` with a `textarea` controlled by `value` and `onChange`.

- [ ] **Step 2: Implement preview**

Create `Preview.jsx` that receives `html` and selected theme and renders a centered 375px preview with `dangerouslySetInnerHTML`.

- [ ] **Step 3: Implement copy button**

Create `CopyButton.jsx` that uses `navigator.clipboard.write` with `text/html` when `ClipboardItem` exists, falling back to `writeText`.

- [ ] **Step 4: Compose App**

Create sample article state, theme selector, rendered HTML derivation, editor, preview, and copy button in `App.jsx`.

- [ ] **Step 5: Verify component build**

Run: `npm run build`

Expected: Vite build succeeds.

## Task 4: Styling And Responsive Layout

**Files:**
- Modify: `src/App.css`
- Modify: `src/index.css`

- [ ] **Step 1: Style the workbench**

Create a neutral app shell with top toolbar, two-column main area, editor panel, preview stage, and stable controls.

- [ ] **Step 2: Add responsive behavior**

At narrow widths, stack editor and preview vertically. Ensure preview remains `max-width: 375px` and centered.

- [ ] **Step 3: Verify build**

Run: `npm run build`

Expected: Vite build succeeds.

## Task 5: Browser Verification

**Files:**
- No source edits unless verification finds issues.

- [ ] **Step 1: Start dev server**

Run: `npm run dev -- --port 5173`

Expected: dev server serves the app at `http://127.0.0.1:5173/`.

- [ ] **Step 2: Open in browser and verify workflows**

Open `http://127.0.0.1:5173/` and verify:

- The sample article is prefilled.
- Theme selector changes all four article themes.
- Preview is mobile-width and centered.
- Data tags show red for positive and green for negative.
- Copy button writes an HTML fragment without `html`, `head`, or `body`.

- [ ] **Step 3: Verify desktop and narrow layout**

Check desktop and mobile/narrow viewport. Fix overflow or clipped text if found.

- [ ] **Step 4: Run final commands**

Run: `npm test` and `npm run build`.

Expected: both pass.

## Commit Notes

This workspace is not a Git repository, so commit steps are intentionally skipped unless the user initializes Git.
