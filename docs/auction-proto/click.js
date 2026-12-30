// 진짜 마우스로 누르는 자리가 맞는지: node click.js <ph|pc>
const fs=require('fs'),path=require('path'),os=require('os'),{spawn,spawnSync}=require('child_process'),D=__dirname,k=process.argv[2],W=k==='ph'?412:1280,H=k==='ph'?915:720,sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const port=9800+Math.floor(Math.random()*150)+(k==='ph'?0:150),dir=fs.mkdtempSync(path.join(os.tmpdir(),'auc-')),ch=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--mute-audio','--no-first-run','--allow-file-access-from-files',`--window-size=${W},${H}`,'--remote-debugging-port='+port,'--user-data-dir='+dir,'about:blank'],{stdio:'ignore'});
const end=c=>{spawnSync('taskkill',['/PID',String(ch.pid),'/T','/F'],{stdio:'ignore'});process.exit(c)};setTimeout(()=>{console.log('시간 초과');end(1)},45000);
let t;for(let i=0;i<80&&!t;i++){try{t=await(await fetch(`http://127.0.0.1:${port}/json`)).json()}catch(e){await sleep(150)}}
const ws=new WebSocket(t.find(x=>x.type==='page').webSocketDebuggerUrl);await new Promise(r=>{ws.onopen=r});let id=0;const P={},err=[];ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){P[d.id](d.result||d);delete P[d.id]}else if(d.method==='Runtime.exceptionThrown')err.push(d.params.exceptionDetails.exception?.description||'err')};
const S=(method,params)=>new Promise(r=>{P[++id]=r;ws.send(JSON.stringify({id,method,params}))}),J=async e=>(await S('Runtime.evaluate',{expression:e,returnByValue:true})).result.value;
await S('Runtime.enable');await S('Page.enable');await S('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:false});
const tap=async q=>{const p=await J(`(()=>{const e=${q};if(!e)return null;const b=e.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,h=document.elementFromPoint(x,y);return {x,y,ok:e===h||e.contains(h)}})()`);if(!p)return '없음';for(const type of['mousePressed','mouseReleased'])await S('Input.dispatchMouseEvent',{type,x:p.x,y:p.y,button:'left',clickCount:1});await sleep(60);return p.ok?'닿음':'가려짐'};
const B=t=>`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(t)})`,L=t=>`document.querySelector('button[aria-label=${JSON.stringify(t)}]')`,O=[];
await S('Page.navigate',{url:'file:///'+D.replace(/\\/g,'/')+`/out/local/${k==='ph'?'Main':'Pc'}.dc.html`});for(let i=0;i<60&&!(await J('!!window.__c'));i++)await sleep(100);await sleep(300);
O.push(['+50',await tap(B('+50')),await J('__c._g.bid[0]')],['+5',await tap(L('5 올리기')),await J('__c._g.bid[0]')],['-10',await tap(B('-10')),await J('__c._g.bid[0]')],['0',await tap(B('0')),await J('__c._g.bid[0]')]);
await J("__c.props.scene='prep'");await sleep(500);O.push(['강탈권',await tap(B('골드 강탈권')),await J('__c._g.sel')],['큰손',await tap(L('큰손 고르기')),await J('__c._g.msg')],['물약',await tap(B('힘의 물약')),await J('__c._g.sel')],['사용',await tap(B('사용')),await J('__c._g.msg')]);
await J("__c.props.scene='cups'");await sleep(6200);O.push(['3번 모자',await tap(L('3번 모자')),await J('__c._g.pick[0]')]);
// 한 바퀴를 빨리 돌려 오류 · 빈 숫자를 본다
O.push(['한 바퀴',await J(`(()=>{const c=__c,L=new Set();clearInterval(c._iv);for(let i=0;i<2300;i++){c.step(0.05);if(i%4===0){const v=c.renderVals();L.add(c.id());const s=JSON.stringify(v);if(/NaN|undefined/.test(s))return '이상한 값 '+c.id()+' '+c._g.t}}return [...L].join(' ')})()`)]);
console.log(k,O.map(x=>x.join(' / ')).join('\n   '),err.length?err.slice(0,2):'오류 없음');end(0)})();
