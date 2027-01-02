# 암시장 화면 (골목 · 환전소 · 연금공방 · 상점 배너) 을 index.html 에 넣는다: python tools/bmk-art/ui/build.py
#   모양은 lib.py · rooms.py · alley.py (시안 원본), 값과 누르기는 bm2.js · 넣는 자리는 // bm2-begin ~ // bm2-end 와 /* bm2-css-begin */ ~ end
#   sc-if 는 늘 한 칸 (<span class="bs"> · svg 안은 <g>) 으로 남긴다 → 값이 바뀌어도 자리가 안 밀려 움직임이 끊기지 않는다
import json,os,re,sys
D=os.path.dirname(os.path.abspath(__file__)); R=os.path.abspath(D+'/../../..'); sys.path.insert(0,D)
import alley; from rooms import ex_room,lab_room,CSS_ROOM; from lib import CSS_ALLEY
def pic(n): return next(f'icons/{d}/{n}.webp' for d in('u5','bmk') if os.path.exists(f'{R}/icons/{d}/{n}.webp'))
CSS=CSS_ALLEY+CSS_ROOM+alley.CSS
KEY=set(re.findall(r'@keyframes ([\w-]+)',CSS)); CLS=set(re.findall(r'\.([a-zA-Z][\w-]*)(?=[^{}]*\{)',re.sub(r'@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*\}','',CSS)))|{'ol','tagc','hit','lowsay'}
def css():
    k=[]; t=CSS.replace('a{color:inherit;text-decoration:none}','')
    def kf(m): k.append(f'@keyframes b2{m[1]}{{{m[2]}}}'); return ''
    t=re.sub(r'@keyframes ([\w-]+)\{((?:[^{}]*\{[^{}]*\})*)\}',kf,t); o=[]
    for sel,body in re.findall(r'([^{}]+)\{([^{}]*)\}',t):
        body=re.sub(r'animation:([\w-]+)',lambda m:'animation:'+('b2'+m[1] if m[1] in KEY else m[1]),body)
        o.append(', '.join('.b2 '+re.sub(r'\.([a-zA-Z][\w-]*)',r'.b2-\1',x.strip()) for x in sel.split(','))+' { '+body+' }')
    return '\n'.join(o+k+["#bmkO.b2 { user-select:none; } #bmkO .bst > div, .b2 .bs { pointer-events:none; } #bmkO .bst button { pointer-events:auto; } .b2 span.bs { display:contents; } .b2 .b2-ol { font-family:'U5 Title', sans-serif; font-weight:400; line-height:1; white-space:nowrap; color:#fff; paint-order:stroke fill; letter-spacing:0; }","@media (prefers-reduced-motion:reduce) { .b2, .b2 * { animation:none !important; transition:none !important; } }"])
def tpl(h):
    h=re.sub(r'@@([a-z0-9-]+)@@',lambda m:pic(m[1]),h)
    h=re.sub(r'(?<![\w-])class="([^"]*)"',lambda m:'class="'+' '.join('b2-'+c if c in CLS else c for c in m[1].split(' '))+'"',h)
    h=re.sub(r'onClick="\{\{ ([\w.]+) \}\}"',r'data-bm="\1"',h); h=re.sub(r'<text ([^>]*)>(\{\{ left \}\})</text>',r'<text class="bm-n" \1>\2</text>',h)
    o='';st=[];v=0
    for p in re.split(r'(<sc-if [^>]*>|</sc-if>|<svg\b|</svg>)',h):
        if p.startswith('<sc-if'): k=re.search(r'value="\{\{ ([\w.]+) \}\}"',p)[1]; t='g' if v else 'span'; st.append(t); o+=f'<{t} class="bs"><!--?{k}-->'
        elif p=='</sc-if>': o+=f'<!--/?--></{st.pop()}>'
        else:
            v+= (p=='<svg')-(p=='</svg>'); o+=p
    assert not st and not v and 'sc-' not in o; return re.sub(r'\n\s*','',o)
T=dict(alP=alley.ph,alC=alley.pc,exP=ex_room(True),exC=ex_room(False),smP=lab_room(True),smC=lab_room(False),bnP=alley.ban(384,1),bnC=alley.ban(486,1))
js='const BMT = {\n'+',\n'.join(f'  {k}: {json.dumps(tpl(h),ensure_ascii=False)}' for k,h in T.items())+'\n};\n'+open(D+'/bm2.js',encoding='utf-8').read().rstrip()+'\n'
P=R+'/index.html'; s=open(P,encoding='utf-8',newline='').read()
for a,b,x in(('// bm2-begin','// bm2-end',js),('/* bm2-css-begin */','/* bm2-css-end */',css()+'\n')):
    i=s.index(a); i=s.index('\n',i)+1; j=s.index(b); s=s[:i]+x+s[j:]
open(P,'w',encoding='utf-8',newline='').write(s); print('넣음',len(js)//1024,'KB 스크립트',len(css())//1024,'KB 모양')
