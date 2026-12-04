/* tex.js: KaTeX typesets every formula on the page. $...$ marks TeX, both in the HTML and in the strings that
   the scripts insert (TX.html). The canvas draws formulas LaTeX typeset at build time instead (texpaths.js). */
'use strict';
window.TX = (() => {
  const cache = new Map();
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function one(s, display = false) {
    const key = (display ? 'D' : 'I') + s;
    if (!cache.has(key)) {
      let h;
      try {
        h = katex.renderToString(s, { displayMode: display, throwOnError: true, strict: 'ignore', output: 'htmlAndMathml' });
        if (!display && s.length <= 28) h = `<span class="nw">${h}</span>`;   // short formulas never break across lines
      }
      catch (e) { console.error(`KaTeX: ${e.message}`); h = `<code>${esc(s)}</code>`; }
      cache.set(key, h);
    }
    return cache.get(key);
  }
  // an HTML string with $...$ formulas -> HTML
  const html = str => String(str).split('$').map((p, i) => i % 2 ? one(p) : p).join('');
  // typeset the $...$ formulas in the text under root (never inside script, style, code, svg, canvas or KaTeX output)
  function render(root = document.body) {
    const skip = 'script,style,code,svg,canvas,textarea,.katex';
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.nodeValue.includes('$') && !n.parentElement.closest(skip) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    const nodes = [];
    while (tw.nextNode()) nodes.push(tw.currentNode);
    for (const n of nodes) {
      const box = document.createElement('span');
      box.innerHTML = n.nodeValue.split('$').map((p, i) => i % 2 ? one(p) : esc(p)).join('');
      n.replaceWith(...box.childNodes);
    }
  }
  render();
  return { one, html, render };
})();
