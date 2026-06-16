import React, { useState } from 'react';

export default function CopyButton({ html }) {
  const [status, setStatus] = useState('idle');

  async function copyHtml() {
    try {
      await copyRichHtml(html);
      setStatus('copied');
      window.setTimeout(() => setStatus('idle'), 1800);
    } catch {
      try {
        await navigator.clipboard?.writeText(html);
        setStatus('copied');
        window.setTimeout(() => setStatus('idle'), 1800);
      } catch {
        setStatus('failed');
      }
    }
  }

  const label = status === 'copied' ? '已复制' : '复制排版';

  return (
    <div className="copy-control">
      <button className="copy-button" type="button" onClick={copyHtml}>
        {label}
      </button>
      <span className={`copy-status copy-status-${status}`} role="status">
        {status === 'copied' ? 'HTML 已写入剪贴板' : status === 'failed' ? '复制失败，请检查浏览器权限' : ''}
      </span>
    </div>
  );
}

async function copyRichHtml(html) {
  try {
    copyHtmlWithSelection(html);
    return;
  } catch {
    // Fall through to the async Clipboard API when legacy rich selection copy is unavailable.
  }

  if (navigator.clipboard?.write && window.ClipboardItem) {
    const htmlBlob = new Blob([html], { type: 'text/html' });
    const textBlob = new Blob([stripTags(html)], { type: 'text/plain' });
    await navigator.clipboard.write([
      new ClipboardItem({
        'text/html': htmlBlob,
        'text/plain': textBlob,
      }),
    ]);
    return;
  }

  throw new Error('No rich clipboard method available');
}

function copyHtmlWithSelection(html) {
  let handled = false;
  const plainText = stripTags(html);
  const onCopy = (event) => {
    event.clipboardData.setData('text/html', html);
    event.clipboardData.setData('text/plain', plainText);
    event.preventDefault();
    handled = true;
  };

  document.addEventListener('copy', onCopy);
  const copied = document.execCommand('copy');
  document.removeEventListener('copy', onCopy);

  if (!copied && !handled) {
    throw new Error('Copy event fallback failed');
  }
}

function stripTags(html) {
  return html.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}
