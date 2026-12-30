// 이 컴퓨터에서 미리 보기 위한 작은 대역 (올리지 않는다): x-dc 틀을 읽어 그리고, 바뀐 곳만 고친다
window.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(s) { Object.assign(this.state, s); this.__r && this.__r(); } forceUpdate() { this.__r && this.__r(); } };
document.addEventListener('DOMContentLoaded', () => {
  const dc = document.querySelector('x-dc'), hm = dc.querySelector('helmet'); [...hm.children].forEach(c => document.head.appendChild(c)); hm.remove();
  const src = document.querySelector('[data-dc-script]').textContent, C = new Function('DCLogic', src + ';return Component')(window.DCLogic), c = new C({}); window.__c = c;
  const T = document.createElement('template'); T.innerHTML = dc.innerHTML; dc.innerHTML = ''; window.__miss = new Set();
  const get = (p, s) => { p = p.trim(); if (p === 'true') return true; if (p === 'false') return false; let v = s; for (const k of p.split('.')) { v = v == null ? undefined : v[k]; } if (v === undefined) window.__miss.add(p); return v; };
  const H = /\{\{([^}]+)\}\}/g, one = (a, s) => { const m = a.match(/^\{\{([^}]+)\}\}$/); return m ? get(m[1], s) : a.replace(H, (x, p) => { const v = get(p, s); return v == null ? '' : v; }); };
  const mk = (n, s, out) => { if (n.nodeType === 3) { out.push(document.createTextNode(n.data.replace(H, (x, p) => { const v = get(p, s); return v == null ? '' : v; }))); return; } if (n.nodeType !== 1) return; const t = n.localName;
    if (t === 'sc-if') { if (get(n.getAttribute('value').replace(/[{}]/g, ''), s)) n.childNodes.forEach(k => mk(k, s, out)); return; }
    if (t === 'sc-for') { (get(n.getAttribute('list').replace(/[{}]/g, ''), s) || []).forEach(v => { const q = Object.create(s); q[n.getAttribute('as')] = v; n.childNodes.forEach(k => mk(k, q, out)); }); return; }
    const e = n.cloneNode(false); for (const a of [...n.attributes]) { const v = one(a.value, s); if (a.name.startsWith('on')) { e.removeAttribute(a.name); e['__' + a.name] = v; e[a.name] = v; } else if (a.name === 'disabled') { if (v) e.setAttribute('disabled', ''); else e.removeAttribute('disabled'); } else e.setAttribute(a.name, v); }
    const L = []; n.childNodes.forEach(k => mk(k, s, L)); L.forEach(k => e.appendChild(k)); out.push(e); };
  const mor = (o, L) => { const A = [...o.childNodes]; L.forEach((n, i) => { const a = A[i]; if (!a) { o.appendChild(n); return; } if (a.nodeType !== n.nodeType || a.localName !== n.localName) { o.replaceChild(n, a); return; } if (n.nodeType === 3) { if (a.data !== n.data) a.data = n.data; return; } for (const x of [...n.attributes]) if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value); for (const x of [...a.attributes]) if (!n.hasAttribute(x.name)) a.removeAttribute(x.name); if (n.onclick) a.onclick = n.onclick; mor(a, [...n.childNodes]); }); A.slice(L.length).forEach(x => x.remove()); };
  c.__r = () => { const s = c.renderVals(), L = []; T.content.childNodes.forEach(n => mk(n, s, L)); mor(dc, L); };
  c.__r(); c.componentDidMount && c.componentDidMount();
});
