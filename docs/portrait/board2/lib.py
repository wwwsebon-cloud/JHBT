# 시안 부품: 게임 CSS 값 그대로 (docs/portrait/README.md · index.html 의 .pt …)
import os,re,json,sys
B='C:/Users/User/AppData/Local/Temp/claude/s/571563685361/scratchpad/ui/'; BO={}
A=lambda n:'@@'+n+'@@'   # 올린 그림 자리
def ol(t,s,w=None,st='',tag='b'): return f'<{tag} class="ol" style="font-size:{s}px;-webkit-text-stroke-width:{w or round(max(3,s*.17),1)}px;{st}">{t}</{tag}>'
def im(n,w,h=None,st='',alt=''): return f'<img src="{A(n)}" alt="{alt}" style="width:{w}px;height:{h or w}px;object-fit:contain;{st}">'
def tile(n,s,c,st='',b=3,r=11): return f'<span class="tile" style="width:{s}px;height:{s}px;border:{b}px solid {c};border-radius:{r}px;{st}"><img src="{A(n)}" alt=""></span>'
XS='<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="#1f2227" stroke-width="7"/><path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="3.500"/></svg>'
BK='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="#1f2227" stroke-width="7"/><path d="M15 5l-7 7 7 7" stroke="#fff" stroke-width="3.500"/></svg>'
CK='<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l5 5L19.500 7"/></svg>'
def flake(s=34,st=''): # 손그림 느낌 눈꽃 (게임 아이콘처럼 검은 테두리)
    a='<g id="a"><path d="M20 20V4.500M20 10l-4.500-4M20 10l4.300-4.300"/></g>'; g=''.join(f'<path transform="rotate({r+[0,3,-2,1,-3,2][i]} 20 20)" d="M20 20V4.500M20 10.500l-4.500-4M20 10.500l4.300-4.300"/>' for i,r in enumerate(range(0,360,60)))
    return f'<svg viewBox="0 0 40 40" width="{s}" height="{s}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;{st}"><g stroke="#1f2227" stroke-width="7.500">{g}</g><g stroke="#aee3ff" stroke-width="3.600">{g}</g><g stroke="#fff" stroke-width="1.300">{g}</g></svg>'
def x(st='right:14px;top:14px',l='닫기'): return f'<button type="button" class="x" aria-label="{l}" style="{st}">{XS}</button>'
def rib(t,c,d,st=''): return f'<div class="rib" style="--rc:{c};--rd:{d};{st}"><i></i><span>{ol(t,22,5)}</span></div>'
def yb(t,s,w,h,st='',more=''): return f'<button type="button" class="yb" style="width:{w}px;height:{h}px;{st}">{ol(t,s,5)}{more}</button>'
def snow(n,h,seed=3,mx=412,k=1): # 천천히 내리는 눈
    import random; R=random.Random(seed); o=''
    for i in range(n):
        s=R.choice([4,5,6,8])*k; d=R.uniform(7,13); o+=f'<i style="position:absolute;left:{R.randint(0,mx)}px;top:{R.randint(0,h-20)}px;width:{s:g}px;height:{s:g}px;border-radius:50%;background:#fff;opacity:{R.choice([.7,.85,1])};--h:{h}px;animation:snow {d:.1f}s linear {-R.uniform(0,d):.1f}s infinite"></i>'
    return f'<div aria-hidden="true" style="position:absolute;inset:0;overflow:hidden;pointer-events:none">{o}</div>'
def board(f,title,body,w=412,h=915,cls='ph',st=''):
    BO[f]=(title,w,h); s=f'''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
<link rel="stylesheet" href="./ui.css">
</head>
<body>
<x-dc>
<helmet>
<style>
body{{margin:0}}
</style>
</helmet>
<div class="{cls}" style="{'' if cls=='ph' and w==412 and h==915 else f'width:{w}px;height:{h}px;'}{st}">
{body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
    open(B+'project/'+f+'.dc.html','w',encoding='utf-8',newline='\n').write(s)
