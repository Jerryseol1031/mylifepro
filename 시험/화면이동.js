(async()=>{const w=n=>new Promise(r=>setTimeout(r,n));const g=new URLSearchParams(location.search);for(let i=0;i<200&&!document.querySelector('.card .단위들, .설정머리');i++)await w(100);await w(500);
const 탭=g.get('go');if(탭==='로드맵'||탭==='설정')document.querySelector('#'+탭+'단추').click();else if(탭){[...document.querySelectorAll('.단위들 button')].find(b=>b.textContent.trim()===탭).click()}
await w(3500);if(g.get('all'))document.querySelectorAll('.참고:not(.열림) .참고머리').forEach(b=>b.click());await w(300);if(g.get('y'))window.scrollTo(0,+g.get('y'));
const s=g.get('s');if(s){const 항=()=>[...document.querySelectorAll('li')];
if(s==='open'){항().forEach(l=>l.querySelectorAll('.평가메모 .더보기').forEach(b=>b.click()));항()[0].querySelector('.상세단추').click()}
if(s==='cal'){document.querySelector('.날짜').click();window.scrollTo(0,0);return}
if(s==='ok'){const m=document.querySelector('#msg');m.style.display='';m.innerHTML='<div class="ok">저장됨 ✓</div>';return}
if(s[0]==='t'){const 말={tname:'이름 바꾸기',tcolor:'색 바꾸기',tmove:'다른 주제로 옮기기'}[s];document.querySelector('.묶음제목단추').click();await w(300);if(말)[...document.querySelectorAll('.묶음메뉴 button')].find(b=>b.textContent===말).click();await w(300);document.querySelector('.묶음').scrollIntoView();window.scrollBy(0,-90);return}
if(s==='move')[...document.querySelectorAll('.순서단추')].find(b=>b.textContent==='순서 변경').click();
if(s==='hoe')[...document.querySelectorAll('.순서단추')].find(b=>b.textContent==='전체 회고').click();
if(s==='edit'){항()[0].querySelector('.항목글').click();await w(300);const b=[...document.querySelectorAll('.고치기펼침 button')].find(b=>/바꾸기|고르기 ▸/.test(b.textContent));if(b)b.click()}
if(s==='ref'){const m=[...document.querySelectorAll('.참고머리')].find(b=>/전날/.test(b.textContent));m.click();await w(200);document.querySelector('.참고 .상세단추').click()}
await w(400);(s==='ref'?[...document.querySelectorAll('.참고')].find(b=>/전날/.test(b.textContent)):document.querySelector('li')).scrollIntoView();window.scrollBy(0,-110)}
})();
