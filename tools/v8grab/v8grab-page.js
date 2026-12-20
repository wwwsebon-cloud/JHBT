window.__grab = function (rootSel) {
  const root = document.querySelector(rootSel);
  if (!root) return { err: 'no root', rules: [], kf: [], html: '' };
  const els = [root, ...root.querySelectorAll('*')];
  const splitSel = s => { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(' || ch === '[') d++; else if (ch === ')' || ch === ']') d--; if (ch === ',' && !d) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; };
  const strip = s => s.replace(/::?(before|after|placeholder|selection|marker|first-letter|first-line|backdrop|-webkit-[a-z-]+|-moz-[a-z-]+)(\([^)]*\))?/g, '').replace(/:(hover|active|focus-visible|focus-within|focus|visited|disabled|enabled|checked|link)\b/g, '');
  const cache = new Map();
  const test = sel => { if (cache.has(sel)) return cache.get(sel); let b = strip(sel).trim(); if (!b || /[>+~]$/.test(b)) b += ' *'; let ok = false; try { ok = els.some(e => e.matches(b)); } catch (e) { ok = false; } cache.set(sel, ok); return ok; };
  const rules = [], kfUse = new Set(), kfAll = {};
  const SH = ['font', 'background', 'border', 'border-top', 'border-bottom', 'border-left', 'border-right', 'margin', 'padding', 'inset', 'gap', 'flex', 'grid-template', 'grid-area', 'transition', 'animation', 'outline', 'border-radius', 'border-color', 'border-width', 'text-decoration', 'list-style', 'place-items', 'overflow', 'mask', '-webkit-mask', 'font-variant'];
  const body = r => { const t = r.cssText; let b = t.slice(t.indexOf('{')); if (!/[\w-]+: ;/.test(b)) return b; const add = []; for (const sh of SH) { const v = r.style.getPropertyValue(sh); if (v && /var\(/.test(v)) add.push(sh + ': ' + v + (r.style.getPropertyPriority(sh) ? ' !important' : '') + ';'); } const at = b.search(/[\w-]+: ;/); const miss = [...new Set((b.match(/[\w-]+(?=: ;)/g) || []).map(x => x.split('-')[0]))].filter(x => !add.some(a => a.startsWith(x))); if (miss.length) add.push('__SH__' + miss.join(',') + '__ '); b = b.slice(0, at) + add.join(' ') + ' ' + b.slice(at).replace(/[\w-]+: ;\s*/g, ''); return b; };
  let seq = 0;
  const walk = (list, wraps) => {
    for (const r of list) {
      seq++;
      if (r.type === 1) {
        const parts = splitSel(r.selectorText).filter(test);
        if (!parts.length) continue;
        rules.push({ i: seq, w: wraps, s: parts, b: body(r) });
        const an = r.style.animationName || ''; const a2 = r.style.animation || '';
        (an + ',' + a2).split(/[\s,]+/).forEach(x => x && kfUse.add(x));
      } else if (r.type === 4) walk(r.cssRules, wraps.concat('@media ' + r.media.mediaText));
      else if (r.type === 12) walk(r.cssRules, wraps.concat('@supports ' + r.conditionText));
      else if (r.type === 7) kfAll[r.name] = r.cssText;
    }
  };
  for (const sh of document.styleSheets) { try { walk(sh.cssRules, []); } catch (e) {} }
  const kf = Object.keys(kfAll).filter(n => kfUse.has(n)).map(n => kfAll[n]);
  const vars = {}; for (const el of [document.documentElement, document.body]) { const cs = getComputedStyle(el); for (let i = 0; i < cs.length; i++) { const p = cs[i]; if (p.startsWith('--')) vars[p] = cs.getPropertyValue(p).trim(); } }
  const pc = getComputedStyle(root.parentElement); const inh = {}; ['font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'color', 'word-break', '-webkit-font-smoothing'].forEach(p => inh[p] = pc.getPropertyValue(p));
  return { rules, kf, vars, inh, html: root.outerHTML, cls: document.documentElement.className, theme: document.documentElement.getAttribute('data-theme'), bodyCls: document.body.className };
};
'ok';
