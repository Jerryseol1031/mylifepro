(async()=>{const w=n=>new Promise(r=>setTimeout(r,n)),out=[];const 줄=t=>[...document.querySelectorAll('.참고')].find(e=>e.querySelector('.참고제목')?.textContent.includes(t));
const 기다=async(f,n=300)=>{for(let i=0;i<n;i++){const v=f();if(v)return v;await w(100)}};const 화면글=()=>document.querySelector('#화면').textContent;const ok=(n,v)=>out.push((v?'OK ':'실패 ')+n);
__탭['계획항목'].push(['yr1','연',String(new Date().getFullYear()),'base_action','실행 초점','','','연간 실행 글','','','1','','']);
try{await 기다(()=>줄('전날'));await w(800);
ok('처음: 이번 주 펼침·전날 접힘',줄('이번 주').classList.contains('열림')&&!줄('전날').classList.contains('열림'));
줄('전날').querySelector('.참고요약').click();ok('요약 글자를 눌러도 펴짐',줄('전날').classList.contains('열림'));
줄('이번 주').querySelector('.참고머리').click();ok('이번 주 접힘',!줄('이번 주').classList.contains('열림')&&줄('이번 주').querySelector('.참고몸').offsetHeight===0);
줄('일간 흐름').querySelector('.참고머리').click();
document.querySelector('.묶음 [aria-label="했다"]').click();await w(200);
ok('평가 뒤에도 여닫은 상태 유지',줄('전날').classList.contains('열림')&&!줄('이번 주').classList.contains('열림')&&줄('일간 흐름').classList.contains('열림'));
ok('흐름표 오늘 칸에 ○',!!줄('일간 흐름').querySelector('tr:nth-child(5) .도형했다'));
줄('일간 흐름').querySelector('.달력넘김').click();await w(300);ok('흐름 앞으로 넘김, 펼침 유지',줄('일간 흐름').classList.contains('열림')&&/지금으로/.test(줄('일간 흐름').textContent));
[...줄('일간 흐름').querySelectorAll('button')].find(b=>/지금으로/.test(b.textContent)).click();await w(300);
줄('일간 흐름').querySelector('th.흐름주제').click();await w(300);ok('주제만 보기',/만 보는 중/.test(줄('일간 흐름').textContent));const t=줄('일간 흐름').querySelector('.글표');ok('주제만 보기 폭 '+t.offsetWidth,t.offsetWidth<=innerWidth);
await w(12000);ok('저장 실패 알림 없음: '+document.querySelector('#msg').textContent.trim().slice(0,40),!/실패|못/.test(document.querySelector('#msg').textContent));
[...document.querySelectorAll('.단위들 button')].find(b=>b.textContent.trim()==='주간').click();const k=await 기다(()=>document.querySelector('.참고가기'));await w(500);
k.click();await w(4000);ok('「분기 화면 ›」 이동',/분기/.test(document.querySelector('.단위들 .골라짐').textContent));
ok('단추 안 단추 없음',!document.querySelector('button button'));
[...document.querySelectorAll('.단위들 button')].find(b=>b.textContent.trim()==='연간').click();await 기다(()=>/로드맵/.test(document.querySelector('#화면 .참고제목')?.textContent));await w(500);
ok('연간은 핵심 목표만(적은 기록은 시트에 그대로)',/핵심 목표/.test(화면글())&&!/실행 초점|체질 초점|연간 실행 글/.test(화면글())&&__탭['계획항목'].some(r=>r[0]==='yr1'));
document.querySelector('#로드맵단추').click();const a=await 기다(()=>document.querySelector('.로드맵칸 textarea'));await w(500);a.value='시험 가치';a.dispatchEvent(new Event('input',{bubbles:true}));[...a.closest('.로드맵칸').querySelectorAll('button')].find(b=>b.textContent.trim()==='저장').click();await w(16000);
document.querySelectorAll('.날짜줄 .넘김')[1].click();const p=await 기다(()=>document.querySelector('.로드맵칸 .참고'),80);ok('다음 해 로드맵에 지난 해 칸',!!p);if(p){p.querySelector('.참고머리').click();ok('펴면 글 보임·폭',/시험 가치/.test(p.querySelector('.참고몸').textContent)&&p.querySelector('.참고몸').offsetHeight>0&&document.documentElement.scrollWidth<=innerWidth);p.scrollIntoView({block:'center'})}
}catch(e){out.push('오류 '+e.message)}
const d=document.createElement('pre');d.id='결과';d.style.cssText='position:fixed;bottom:0;left:0;right:0;background:#000;color:#0f0;font:11px monospace;z-index:99;white-space:pre-wrap;margin:0';d.textContent=out.join('\n')+'\n끝';document.body.append(d)})();
