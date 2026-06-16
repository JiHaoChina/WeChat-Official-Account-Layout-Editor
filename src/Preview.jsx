import React from 'react';

export default function Preview({ html, themeName }) {
  return (
    <section className="preview-panel panel-shell" aria-label="微信公众号预览区">
      <div className="panel-heading">
        <h2>实时预览</h2>
        <span>{themeName}</span>
      </div>
      <div className="preview-stage">
        <div
          className="wechat-preview"
          data-testid="wechat-preview"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </section>
  );
}
