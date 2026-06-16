import React, { useMemo, useState } from 'react';
import CopyButton from './CopyButton.jsx';
import Editor from './Editor.jsx';
import Preview from './Preview.jsx';
import { markdownToInlineHtml } from './markdownParser.js';
import { defaultThemeKey, themes } from './themes.js';
import './App.css';

const sampleArticle = `# 本周 A 股量化策略回顾

> **核心观点**：本周多因子组合在震荡行情中保持小幅超额，波动率因子贡献明显，但成交拥挤度开始上升，需要降低高换手暴露。

## 策略收益 vs 沪深300

| 指标 | 多因子策略 | 沪深300 |
| --- | --- | --- |
| 本周收益 | [数据: +3.21%] | [数据: -1.05%] |
| 最大回撤 | [数据: -0.82%] | [数据: -2.14%] |
| 信息比率 | 1.42 | 0.38 |

本周市场主线集中在高股息与低波动资产，动量因子出现短期钝化。组合层面维持行业中性约束，并将单票权重上限控制在 3% 以内。

### 因子观察

- 质量因子继续贡献正收益
- 小市值暴露边际降温
- 成交额分位数高于 80% 的股票需要降低权重

1. 先计算过去 20 日收益率
2. 再对行业内股票做分位数标准化
3. 最后叠加波动率惩罚项

\`\`\`python
def momentum_factor(close):
    ret_20 = close / close.shift(20) - 1
    factor = ret_20.rank(pct=True)
    return factor.clip(0.05, 0.95)
\`\`\`

从风险角度看，组合本周 beta 维持在 0.86，行业偏离可控。若下周指数继续缩量，建议将仓位从 90% 下调到 80%，并观察北向资金流入是否恢复。

---

结论：当前策略仍处于可交易区间，但短线不宜继续提高换手率。`;

export default function App() {
  const [markdown, setMarkdown] = useState(sampleArticle);
  const [themeKey, setThemeKey] = useState(defaultThemeKey);
  const currentTheme = themes[themeKey];
  const renderedHtml = useMemo(() => markdownToInlineHtml(markdown, currentTheme), [markdown, currentTheme]);

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <h1>微信公众号量化文章排版工具</h1>
          <p>Markdown 写作，实时预览，一键复制内联 HTML。</p>
        </div>
        <div className="toolbar" aria-label="排版工具栏">
          <label className="theme-select-label">
            <span>主题</span>
            <select value={themeKey} onChange={(event) => setThemeKey(event.target.value)}>
              {Object.entries(themes).map(([key, theme]) => (
                <option key={key} value={key}>
                  {theme.name}
                </option>
              ))}
            </select>
          </label>
          <CopyButton html={renderedHtml} />
        </div>
      </header>
      <section className="workspace" aria-label="文章排版工作台">
        <Editor value={markdown} onChange={setMarkdown} />
        <Preview html={renderedHtml} themeName={currentTheme.name} />
      </section>
    </main>
  );
}
