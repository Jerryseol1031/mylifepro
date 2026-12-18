// 가짜 구글 — 구글에 로그인하지 않고 앱을 돌려 보는 시험 도구.
// 시트를 메모리 안에 흉내 내고, 드라이브·시트 요청을 가로채 거기서 읽고 쓴다.
// 시험하기.ps1 이 index.html 의 구글 스크립트 자리에 이 파일을 끼워 넣은 시험 페이지를 만든다.
// 브라우저 콘솔에서 쓸 수 있는 손잡이:
//   __탭            지금 시트 내용 (탭 이름 → 줄 배열)
//   __느림 = 700    요청마다 기다리는 시간(ms). 휴대폰 통신을 흉내 낸다 (검수 10번)
//   __실패 = true   쓰기 요청을 전부 실패시킨다
//   __요청수        지금까지 보낸 요청 수 (연타 합치기 확인용)
//   __승인 = '중단'  접수 창구의 답 — '승인'(기본) · '대기' · '중단' · '없음' · '오류'(창구 고장 흉내)
//   __신분증 = '먹통'  창 없는 신원 증명서가 안 오는 경우 흉내(10초 뒤 「확인필요」 화면 — 사파리·쉬는 시간). '늦게' = 12초 뒤에 온다(구글 띠를 늦게 누름)
//   __창구에간것     창구로 보낸 본문들 — 기록용 출입증(FAKE)이 섞이지 않는지 본다
//   새 사람 시험: 주소 끝에 ?새사람 — 기록 시트가 없는 사람으로 시작한다 (?새사람&승인=없음 처럼 함께 쓴다)
//   로그인 시험: ?로그인전 — 로그인이 안 된 상태로 시작한다. ?로그인전&계정=tester@example.com — 쓰던 기기에서 로그인만 풀린 상태
//   옛 로드맵 시험: ?키워드칸 — 「핵심 가치」가 「비전 키워드」였던 시트(2026-10-17 ~ 12-16). 이름만 바뀌고 글은 남는지 본다
//   반복 시험: ?연속못함 — 「달리기 5km」(실행 초점)가 어제·그제 ✕, 지난주·지지난주 ✕. 기본 시트에는 이제 안 쓰는 옛 「이월횟수」 칸이 남아 있다
(function () {
  const 오늘 = 자정(new Date());
  const 날 = n => 날짜글(하루뒤(오늘, n));
  const 이번주 = 주정보(오늘).기간, 지난주 = 주정보(하루뒤(오늘, -7)).기간;
  const 분 = 분기찾기(오늘), 전분 = 분기찾기(하루뒤(분.시작, -1));
  const 이번분기 = 분.연 + '-Q' + 분.q, 지난분기 = 전분.연 + '-Q' + 전분.q, 올해 = String(분.연);
  const 탭 = {
    '영역설정': [['영역ID','이름','기본/커스텀','일','주','분기','연','순서','수정시각','삭제됨'],
      ['base_action','실행 초점','기본','O','O','O','O','1','',''],
      ['base_constitution','체질 초점','기본','O','O','O','O','2','',''],
      ['base_goal','핵심 목표','기본','','','O','O','3','',''],
      ['ct_health','건강','커스텀','O','O','','','4','','']],
    // 옛 칸으로 만들어진 빈 주제설정 — 앱이 켜질 때 새 칸으로 바꿔 쓰는지 본다 (설계 5-7-1)
    '주제설정': [['주제ID','영역ID','영역','이름','상태','순서','수정시각','삭제됨']],
    '계획항목': [['항목ID','기간 단위','기간','영역ID','영역','주제ID','주제','계획','평가','평가메모','이월횟수','순서','수정시각','삭제됨'],
      ['it_w1','주',이번주,'base_action','실행 초점','','','이번 주 계획 가','','','0','1','',''],
      ['it_w2','주',이번주,'base_action','실행 초점','','','이번 주 계획 나','','','0','2','',''],
      ['it_w3','주',지난주,'base_action','실행 초점','','','지난주 계획','했다','','0','1','',''],
      ['it_y1','일',날(-1),'base_action','실행 초점','','','어제 계획 가','했다','','0','1','',''],
      ['it_y2','일',날(-1),'base_action','실행 초점','','','어제 계획 나','일부','','0','2','',''],
      ['it_t1','일',날(0),'base_constitution','체질 초점','tp_1','예시 주제','주제 붙은 계획','','','3','1','',''],
      ['it_t2','일',날(0),'base_constitution','체질 초점','','','주제 없는 계획','','','0','2','',''],
      // 분기·연간 ([4-5]) — 올해 계획은 핵심 목표·실행만(체질은 「연간 계획 없음」을 본다), 지난 분기는 평가·평가메모까지
      ['it_n1','연',올해,'base_goal','핵심 목표','','','자격증 취득','','','0','1','',''],
      ['it_n2','연',올해,'base_action','실행 초점','','','매주 기출 풀기','','','0','1','',''],
      ['it_p1','분기',지난분기,'base_goal','핵심 목표','','','자격시험 1차 합격','일부','2과목만 통과\n나머지 과목은 기출을 덜 풀었다\n다음 분기엔 주 2회로','0','1','',''],
      ['it_p2','분기',지난분기,'base_action','실행 초점','','','주 3회 공부','했다','','0','1','',''],
      ['it_q1','분기',이번분기,'base_goal','핵심 목표','tp_x','직장','자격시험 2차 합격','','','0','1','',''],
      ['it_q2','분기',이번분기,'base_goal','핵심 목표','tp_y','나삶프','모임 인원 늘리기','','','0','2','',''],
      ['it_q3','분기',이번분기,'base_action','실행 초점','tp_y','나삶프','앱 만들기에 집중','','','0','1','',''],
      ['it_q4','분기',이번분기,'base_action','실행 초점','tp_x','직장','기출 주 2회','','','0','2','',''],
      ['it_q5','분기',이번분기,'base_action','실행 초점','','','주제 없는 분기 계획','','','0','3','',''],
      ['it_l1','연',String(분.연 - 1),'base_goal','핵심 목표','','','이직 준비','못했다','회사 일이 몰려 미룸','0','1','','']],
    '피드백': [['피드백ID','기간 단위','기간','영역ID','영역','피드백','수정시각','삭제됨'],
      ['fb_y','일',날(-1),'base_action','실행 초점','어제 피드백','',''],
      ['fb_p','분기',지난분기,'base_goal','핵심 목표','시험 직전 한 달에 몰아서 했다\n평일 저녁이 야근으로 자주 무너졌고\n주말에 몰아서 하다 보니 지쳤다','','']],
    '일기': [['일기ID','기간 단위','기간','내용','수정시각','삭제됨']],
    '핵심문제': [['핵심문제ID','기간 단위','기간','내용','수정시각','삭제됨'],
      ['cp_p','분기',지난분기,'저녁 시간을 계획 없이 흘려보낸다\n계획을 너무 크게 잡는다','',''],
      ['cp_l','연',String(분.연 - 1),'목표를 너무 많이 세운다','','']],
    // 생년 칸이 생기기 전의 로드맵 — 켜질 때 「생년」을 맨 뒤에 붙이는지 본다. 지난 해 것은 칸 아래 접혀 보여야 한다
    '로드맵': [['연도','비전','미션','꿈꾸는 삶의 모습','3년 후','1년 후','수정시각'],
      [String(분.연 - 1),'지난 해 비전 한 문장','지난 해 미션','지난 해 꿈꾸는 삶의 모습\n둘째 줄','지난 해 3년 후','지난 해 1년 후','']]
  };
  // 석 달치 건강 기록 — 영역 이름을 바꿀 때 사본을 한꺼번에 고치는 대기 시간을 본다
  for (let n = -90; n <= 0; n++) 탭['계획항목'].push(['it_h' + (n + 90), '일', 날(n), 'ct_health', '건강', '', '', '산책 ' + (n + 90), n < 0 ? '했다' : '', '', '0', '1', '', '']);
  if (new URLSearchParams(location.search).has('연속못함')) [['일',날(0),''],['일',날(-1),'못했다'],['일',날(-2),'못했다'],['일',날(-3),'했다'],['일',날(-4),'못했다'],
    ['주',이번주,'못했다'],['주',지난주,''],['주',주정보(하루뒤(오늘, -14)).기간,'못했다'],['주',주정보(하루뒤(오늘, -21)).기간,'못했다']].forEach(([단, 간, 평], i) =>
    탭['계획항목'].push(['it_r' + i, 단, 간, 'base_action', '실행 초점', '', '', '달리기 5km', 평, '', '0', '9', '', '']));
  // ?많이 — 주제와 기록이 많은 사람: 지난 12주 일간·주간. 주제 색 넷, 빼 둔 주제 하나. 흐름 띠와 주제 바꾸기를 본다
  if (new URLSearchParams(location.search).has('많이')) {
    탭['주제설정'] = [['주제ID','이름','구분','상태','색','순서','수정시각','삭제됨'],
      ['tp_a','나삶프','목표·실행','','노랑','1','',''], ['tp_b','직장','목표·실행','','파랑','2','',''], ['tp_c','독서','목표·실행','','빨강','3','',''],
      ['tp_d','기상','체질','','초록','1','',''], ['tp_o','영어','목표·실행','빼둠','보라','4','','']];
    const 평 = ['했다','일부','못했다','했다','했다'], 줄 = (id, 단, 간, 영, 주, 이름, 글, 평가) => 탭['계획항목'].push([id, 단, 간, 영, 영 === 'base_action' ? '실행 초점' : '체질 초점', 주, 이름, 글, 평가, '', '0', '9', '', '']);
    for (let n = 0; n < 84; n++) { if (n % 9 === 5) continue;
      [['tp_a','나삶프','모임 자료 정리'],['tp_b','직장','기획안 쓰기'],['tp_c','독서','30쪽 읽기']].forEach(([id, 이름, 글], i) => 줄('m' + n + i, '일', 날(-n), 'base_action', id, 이름, 글, n ? 평[(n + i * 2) % 5] : ''));
      줄('m' + n + 'd', '일', 날(-n), 'base_constitution', 'tp_d', '기상', '6시 일어나기', n ? 평[(n * 2) % 5] : ''); }
    for (let w = 0; w < 12; w++) { const 간 = 주정보(하루뒤(오늘, -7 * w)).기간;
      줄('mw' + w, '주', 간, 'base_action', 'tp_a', '나삶프', '모임 준비', w ? 평[w % 5] : ''); 줄('mx' + w, '주', 간, 'base_action', 'tp_b', '직장', '보고서', w ? 평[(w + 1) % 5] : ''); }
  }
  if (new URLSearchParams(location.search).has('키워드칸')) 탭['로드맵'] = [['연도','생년','비전','비전 키워드','비전 생각 정리','미션','꿈꾸는 삶의 모습','3년 후','1년 후','수정시각'],
    [String(분.연),'1987','올해 비전','사랑, 성장','올해 생각','올해 미션','','','',''], [String(분.연 + 1),'1987','','행복','','','','','','']];
  let 시트있음 = !new URLSearchParams(location.search).has('새사람');
  if (!시트있음) for (const k of Object.keys(탭)) delete 탭[k];
  window.__탭 = 탭;
  window.__요청수 = 0;
  window.__느림 = 700; window.__실패 = false;
  const 주소값 = new URLSearchParams(location.search);   // 예: ?승인=중단 · ?신분증=막힘 — 켜질 때부터 그 상황으로
  window.__승인 = 주소값.get('승인') || '승인'; window.__신분증 = 주소값.get('신분증') || '됨'; window.__창구에간것 = [];
  localStorage.removeItem('pronote_승인'); localStorage.removeItem('pronote_계정');
  const 열번호 = s => { let n = 0; for (const c of s) n = n * 26 + (c.charCodeAt(0) - 64); return n - 1; };
  const 범위 = r => { const m = r.match(/^'(.+)'!([A-Z]+)(\d+)/); return { 탭: m[1], 열: 열번호(m[2]), 행: Number(m[3]) - 1 }; };
  const 응답 = (o, s) => new Response(JSON.stringify(o), { status: s || 200 });
  window.fetch = async (url, opt) => {
    url = decodeURIComponent(url);
    window.__요청수++;
    await new Promise(r => setTimeout(r, window.__느림));
    if (window.__실패 && opt && opt.method === 'POST') return 응답({ error: '가짜 실패' }, 500);
    if (url.startsWith('https://script.google.com/')) {
      window.__창구에간것.push(opt.body);
      const 받은 = JSON.parse(opt.body);
      const 믿을만 = 받은.신원증명서 === 'FAKE_ID' || 받은.출입증 === 'FAKE_EMAIL';   // 기록용 출입증(FAKE)은 거절
      if (window.__승인 === '오류' || !믿을만) return 응답({ 결과: '오류', 까닭: '가짜 창구 오류' });
      if (받은.요청) { const 처음 = window.__승인 === '없음'; window.__승인 = '대기'; return 응답({ 결과: 처음 ? '요청됨' : '이미', 이메일: 'tester@example.com' }); }
      return 응답({ 결과: window.__승인, 이메일: 'tester@example.com' });
    }
    if (url.includes('/drive/v3/about')) return 응답({ user: { emailAddress: 'tester@example.com' } });
    if (url.includes('/drive/v3/files?q=')) return 응답({ files: 시트있음 ? [{ id: 'S1', name: '가짜 시트' }] : [] });
    if (url.includes('/drive/v3/files?fields=id')) { 시트있음 = true; return 응답({ id: 'S1' }); }
    if (url.includes('?fields=sheets.properties')) return 응답({ sheets: [{ properties: { sheetId: 0, title: '시트1' } }] });
    if (url.endsWith(':batchUpdate') && !url.includes('values:')) return 응답({});
    if (url.includes('values:batchGet')) {
      const rs = [...url.matchAll(/ranges=([^&]+)/g)].map(m => m[1]);
      for (const r of rs) if (!탭[범위(r).탭]) return 응답({ error: 'Unable to parse range: ' + r }, 400);
      return 응답({ valueRanges: rs.map(r => ({ values: 탭[범위(r).탭].map(x => x.map(v => String(v))) })) });
    }
    if (url.includes('values:batchUpdate')) {
      JSON.parse(opt.body).data.forEach(d => {
        const p = 범위(d.range);
        if (!탭[p.탭]) 탭[p.탭] = [];
        d.values.forEach((줄, i) => { const row = 탭[p.탭][p.행 + i] || (탭[p.탭][p.행 + i] = []); 줄.forEach((v, j) => { row[p.열 + j] = String(v); }); });
      });
      return 응답({});
    }
    if (url.includes(':append')) {
      const t = url.match(/values\/'(.+)'!A1:append/)[1];
      탭[t].push(JSON.parse(opt.body).values[0].map(v => String(v)));
      return 응답({});
    }
    return 응답({ error: '가짜 구글이 모르는 요청: ' + url }, 404);
  };
  // ?로그인전 이면 로그인 단추부터 시작한다 · ?계정=주소 를 함께 쓰면 전에 쓰던 기기에서 출입증만 끝난 경우
  if (주소값.has('로그인전')) localStorage.removeItem('pronote_token');
  else localStorage.setItem('pronote_token', JSON.stringify({ t: 'FAKE', 만료: Date.now() + 3600e3 }));
  if (주소값.get('계정')) localStorage.setItem('pronote_계정', 주소값.get('계정'));
  // 기록용 출입증은 위에서 미리 넣어 둔다. 회원 확인용 신분증은 요청하면 잠시 뒤 준다
  //  · 창 없이: 신원 증명서(FAKE_ID) — __신분증으로 안 오거나 늦게 오게 할 수 있다
  //  · 단추를 눌렀을 때: 이메일 출입증(FAKE_EMAIL)
  let 증명서설정 = null;
  window.__구글에준힌트 = [];   // 구글에 「이 계정으로」라고 알린 값들 — 계정 선택 화면 막기 확인용
  window.google = { accounts: {
    oauth2: {
      initTokenClient: cfg => ({ requestAccessToken(o) {
        window.__구글에준힌트.push((cfg.scope === 'email' ? '이메일창:' : '기록창:') + ((o && o.hint) || '없음'));
        setTimeout(() => {
          if (cfg.scope !== 'email') cfg.callback({ access_token: 'FAKE', expires_in: 3600 });
          else cfg.callback({ access_token: 'FAKE_EMAIL' });
        }, window.__느림);
      } }),
      hasGrantedAllScopes: () => true },
    id: {
      initialize: cfg => { 증명서설정 = cfg; window.__구글에준힌트.push('증명서:' + (cfg.login_hint || '없음')); },
      prompt: () => {
        const 상태 = window.__신분증;
        if (상태 === '먹통' || 상태 === '막힘') return;   // 답이 안 온다 (사파리·쉬는 시간)
        setTimeout(() => 증명서설정.callback({ credential: 'FAKE_ID', select_by: 'fedcm_auto' }), 상태 === '늦게' ? 12000 : window.__느림);
      },
      disableAutoSelect: () => {} } } };
})();
