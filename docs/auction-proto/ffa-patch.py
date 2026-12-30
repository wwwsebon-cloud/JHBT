import re,sys
S=sys.argv[1]
s=open('index.html',encoding='utf-8',newline='').read()
def r(a,b,c=1):
    global s
    n=s.count(a); assert n==c,(a[:70],n); s=s.replace(a,b)
r("""  const a = [], e = []; for (const u of S.units) if (u.alive) (u.side === 'a' ? a : e).push(u);
  return (S._ix = {""".replace('\n','\r\n') if "const a = [], e = []; for (const u of S.units) if (u.alive) (u.side === 'a' ? a : e).push(u);\r\n" in s else """  const a = [], e = []; for (const u of S.units) if (u.alive) (u.side === 'a' ? a : e).push(u);
  return (S._ix = {""",
"""  if (S.ffa) { const o = { ref: S.units, n: S.units.length, d: S.deaths, a: [], e: [], b: [], c: [], v: [], f: { a: [], e: [], b: [], c: [], v: [] } }; for (const u of S.units) if (u.alive) o[u.side].push(u);
    for (const k of ['a', 'e', 'b', 'c']) o.f[k] = S.ffa === 'farm' ? o.v : S.units.filter(u => u.alive && u.side !== k && u.side !== 'v'); return (S._ix = o); }
  const a = [], e = []; for (const u of S.units) if (u.alive) (u.side === 'a' ? a : e).push(u);
  return (S._ix = {""")
r("const foeList = u => { const L = sideIx()[u.st.charm > 0 ? u.side : u.side === 'a' ? 'e' : 'a'];",
  "function ffOp(u) { if (!S.ffa) return u.side === 'a' ? 'e' : 'a'; if (S.ffa === 'farm') return 'v'; let b = null, d = 1e9; for (const x of sideIx().f[u.side]) { const q = Math.hypot(x.x - u.x, x.y - u.y); if (q < d) { d = q; b = x; } } return b ? b.side : u.side === 'a' ? 'e' : 'a'; }\nconst foeList = u => { const L = u.st.charm > 0 ? sideIx()[u.side] : S.ffa ? sideIx().f[u.side] : sideIx()[u.side === 'a' ? 'e' : 'a'];")
# 전투 능력: 상대 진영 = 가장 가까운 적의 진영
lines=s.split('\n'); n=0
for i,l in enumerate(lines):
    if 22900<i<31000 and 'function ffOp' not in l and "u.side === 'a' ? 'e' : 'a'" in l and 'cwU' not in l:
        n+=l.count("u.side === 'a' ? 'e' : 'a'"); lines[i]=l.replace("(u.side === 'a' ? 'e' : 'a')","(ffOp(u))").replace("u.side === 'a' ? 'e' : 'a'","ffOp(u)")
s='\n'.join(lines); print('능력 쪽 치환',n)
r("function tileXY(side, t) {","const FFA_P = { a: [.2, .2], e: [.8, .2], b: [.8, .8], c: [.2, .8], v: [.5, .5] };\nfunction tileXY(side, t) { if (S.ffa) { const p = FFA_P[side], c = t % 3 - 1, w = Math.floor(t / 3) - 2; return { x: FW() * p[0] + c * 82, y: FH() * p[1] + w * 82 }; }")
r("coMap() ? CO.MAP : isEW()","S.ffa || coMap() ? CO.MAP : isEW()",2)
r("  if (S.cw) return cwStep(dt); // R2.33 성뿌수기","  if (S.ffa) return S.ffaJ && S.ffaJ(dt);\n  if (S.cw) return cwStep(dt); // R2.33 성뿌수기")

r("if (!S.ocM) S.ocM = { a: [], e: [] };","if (!S.ocM) S.ocM = four(() => []);")
r("(S.njF = { a: { L: [] }, e: { L: [] } })","(S.njF = four(() => ({ L: [] })))")
r("(S.spm = { a: { L: [], pen: [], w: 0 }, e: { L: [], pen: [], w: 0 } })","(S.spm = four(() => ({ L: [], pen: [], w: 0 })))")
s=s.replace("(S.ptK = { a: [], e: [] })","(S.ptK = four(() => []))").replace("(S.rel = { a: {}, e: {} })","(S.rel = four(() => ({})))")
s=s.replace("for (const s of ['a', 'e']) for (const f of S.njF[s].L)","for (const s of SDS()) for (const f of S.njF[s].L)").replace("for (const side of ['a', 'e']) { const q = S.spm[side];","for (const side of SDS()) { const q = S.spm[side];")
r("const FFA_P =","const SDS = () => (S.ffa ? ['a', 'e', 'b', 'c'] : ['a', 'e']), four = f => (S.ffa ? { a: f(), e: f(), b: f(), c: f(), v: f() } : { a: f(), e: f() });\nconst FFA_P =")
open(S+'/ffa.html','w',encoding='utf-8',newline='').write(s)
