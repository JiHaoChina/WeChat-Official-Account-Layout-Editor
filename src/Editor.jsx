import React from 'react';

export default function Editor({ value, onChange }) {
  return (
    <section className="editor-panel panel-shell" aria-label="Markdown 编辑区">
      <div className="panel-heading">
        <h2>Markdown 输入</h2>
        <span>{value.length} 字符</span>
      </div>
      <textarea
        className="markdown-editor"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        spellCheck="false"
        aria-label="Markdown 文章内容"
      />
    </section>
  );
}
