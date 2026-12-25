# PC 시안 부품 (값은 세로 화면에서 뽑은 것 그대로 · 단위 = 1280×720 판)
import json,re,os
B=os.path.dirname(os.path.abspath(__file__)).replace('\\','/')+'/'; D=json.load(open(B+'data.json',encoding='utf-8')); J={x['id']:x for x in D['ids']}; N={x['n']:x for x in D['ids']}
A=lambda n:'@@'+n+'@@'
SIG=lambda i:J[i]['sig'] or {'bat':'#d103f9','scythe':'#737782'}.get(i,'#737782')
def ol(t,s=None,w=None,st='',tag='b'): return f'<{tag} class="ol" style="{f"font-size:{s}px;" if s else ""}{f"-webkit-text-stroke-width:{w}px;" if w else ""}{st}">{t}</{tag}>'
def im(n,w,h=None,st='',alt=''): return f'<img src="{A(n)}" alt="{alt}" style="width:{w}px;height:{h or w}px;object-fit:contain;{st}">'
def dot(n='',st='right:-7px;top:-7px'): return f'<span class="dot{" n" if n else ""}" style="{st}">{n}</span>'
S='fill="#fff" stroke="#1f2227" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"'
def sv(p,s=28,a=S): return f'<svg viewBox="0 0 24 24" width="{s}" height="{s}" {a}>{p}</svg>'
IC={'우편':'<rect x="2.5" y="5" width="19" height="14" rx="1.5"/><path d="M3 6.500l9 7 9-7" fill="none"/>','패치노트':'<path d="M4.500 2h10l5 5v15h-15z"/><path d="M14.500 2v5h5M8 11.500h8M8 16h8" fill="none"/>','지후 TV':'<path d="M7.500 2l4.500 4.500L16.500 2" fill="none"/><rect x="2" y="6.500" width="20" height="14.500" rx="2.500" fill="#ff6b57"/><path d="M10 10.200v7l5.600-3.500z"/>','커뮤니티':'<path d="M3 4h18v12H11l-5 5v-5H3z"/><path d="M8 10h.01M12 10h.01M16 10h.01" stroke-width="3"/>','도감':'<path d="M4 3h16v18H4z" fill="#ff9a5c"/><path d="M8 3v18" fill="none"/><path d="M12 9h.01M16 9h.01M12 14q2-2 4 0" fill="none" stroke-width="2.200"/>','설정':'<path d="M10 2h4l.7 3 2.300 1 2.700-1.600 2.800 2.800L20.900 10l.9 2-.9 2 1.600 2.800-2.800 2.800L17 18l-2.300 1-.7 3h-4l-.7-3L7 18l-2.700 1.600-2.800-2.800L3.100 14l-.9-2 .9-2-1.600-2.800 2.800-2.800L7 6l2.300-1z" fill="#eceef0"/><circle cx="12" cy="12" r="3.500" fill="#8c8c8c"/>'}
PIC={'소식':'i-news','친구':'i-units','전투기록':'i-battle'}
def ic(n,s=28): return im(PIC[n],s) if n in PIC else sv(IC[n],s)
BURG='<svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" stroke="#55595e" stroke-width="5.500"/><path d="M4 6h16M4 12h16M4 18h16" stroke="#fff" stroke-width="3"/></svg>'
RKE=re.sub(r'^.*?(<svg)',r'\1',D['rke']).split('</svg>')[0].replace('<svg ','<svg width="{w}" height="{h}" style="flex:none;overflow:visible" ')+'</svg>'
def rke(h=38): return RKE.replace('{w}',f'{h*140/124:.1f}').replace('{h}',str(h))
def mn(n,d='',g=''): return f'<button type="button"{f" data-go={chr(34)}{g}{chr(34)}" if g else ""} class="mn">{BURG if n=="메뉴" else ic(n)}{ol(n)}{dot() if d=="1" else dot(d) if d else ""}</button>'
def hd(btn,wide=0): # 위 줄: 왼쪽 = 나 · 오른쪽 = 재화와 메뉴에서 나온 버튼
    cap=lambda k,p,v:f'<span class="cap {k}" style="{"flex:1;margin-left:14px;height:32px" if wide else ""}">{im(p,31) if not wide else im(p,38,st="left:-16px;top:-5px;width:38px;height:38px")}{ol(v,18 if wide else 15.5,4 if wide else 3.4)}</span>'
    return f'''<header class="hd">
<button type="button" class="nm">{rke(40)}<span class="c" style="align-items:flex-start;gap:5px">{ol('세본',19,4.4)}{ol('랭크 21',14,3.4,'color:#ffe27a')}</span></button>
<button type="button" class="tr"><span class="r" style="gap:6px">{im('i-trophy',25)}{ol('1,044',22,4.2,'color:#ffe27a')}</span><span class="bar" style="width:108px;background:#234167"><i style="width:44%"></i></span></button>
<button type="button" class="sp">{im('i-p10',46,st='transform:rotate(-8deg)')}<span class="c" style="flex:1;gap:6px;align-items:flex-start">{ol('시즌 패스',19,4.4)}<span class="bar" style="width:100%;background:#7a4e00"><i style="width:62%;background:#fff"></i></span></span>{ol('14',27,5)}</button>
<span style="flex:1"></span>
<span class="cs" style="{'width:330px;flex-direction:row;align-items:center;gap:12px' if wide else ''}">{cap('d','i-gem','207,191')}{cap('g','i-gold','12,493,468')}</span>
<span class="r" style="gap:7px;align-items:stretch;margin-left:4px">{''.join(mn(*b) for b in btn)}</span>
</header>'''
GOTO={'상점':' data-go="Shop"','지후':' data-go="Units"','전투':' data-go="Main"'}
def tabs(on):
    L=[('상점','i-shop',''),('지후','i-units',''),('전투','i-battle',''),('이벤트','i-event','3'),('랭킹','i-rank','')]; o=''
    for n,p,d in L:
        a=n==on; o+=f'<button type="button"{GOTO.get(n,"") if not a else ""} class="{"on" if a else ""}"{" aria-current=page" if a else ""}><span style="position:relative">{im(p,76 if a else 44,st="margin:-24px 0 -4px" if a else "margin:-2px 0")}{dot(d,"right:-6px;top:-7px") if d else ""}</span>{ol(n)}</button>'
    return f'<nav class="tb" aria-label="아래 탭">{o}</nav>'
def tile(n,s,b=3,r=11): return f'<span class="tile" style="--s:{SIG(n)};width:{s}px;height:{s}px;border-width:{b}px;border-radius:{r}px">{im(n,s-2*b-4)}</span>'
def board(f,title,body,w=1280,h=720,st=''):
    body=re.sub(r'<button type="button" data-go="([\w-]+)"(.*?)</button>',r'<a href="\1.dc.html"\2</a>',body,flags=re.S)
    s=f'''<!doctype html>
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
<div class="pc" style="{'' if w==1280 and h==720 else f'width:{w}px;height:{h}px;'}{st}">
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
'''.replace(' aria-current=page',' aria-current="page"')
    open(B+'project/'+f+'.dc.html','w',encoding='utf-8',newline='\n').write(s)
