# 여러 화면을 휴대폰 크기(너비 360)로 나란히 본다. 시작하면 http://localhost:8787/cmp 를 연다. 끝내려면 Ctrl+C.
# 화면 하나만:  http://localhost:8787/?많이&go=일간   (일간 · 주간 · 분기 · 연간 · 로드맵 · 설정)
#   뒤에 붙이는 것:  &all=1 참고 모두 펼침 · &y=620 내려 보기 · &me=1 상세와 평가 메모가 있는 자료 · &long=1 두 줄 제목 · &many=1 주제 여덟
#                    &s=open 상세 펼침 · edit 고치기 · move 순서 변경 · hoe 전체 회고 · ref 전날 펼침 · ok 저장됨 · topic 주제 메뉴(tname 이름 · tcolor 색 · tmove 옮기기)
# 노트북 크기(너비 1280)로:  http://localhost:8787/cmp?PC  · 아무 너비로:  http://localhost:8787/cmp?w=620
#   가짜구글.js 의 손잡이(?새사람 · ?로그인전 등)도 그대로 쓴다
# 두 세션이 함께 시험할 때:  -포트 8788  을 주고 주소의 8787도 바꾼다
# 동작 시험:  http://localhost:8787/?많이&test=1   2분쯤 뒤 화면 아래에 OK / 실패가 나온다
# 시안 견주기:  -시안 폴더  를 주고 &css=이름 을 붙이면 그 폴더의 이름.css 를 얹는다. 앱 파일은 안 바뀐다
param([string]$시안 = '', [int]$포트 = 8787)
$여기 = $PSScriptRoot
function 글($f) { [IO.File]::ReadAllText($f) }
$구글자리 = '<script src="https://accounts.google.com/gsi/client" async defer onload="initGoogle()"></script>'
$l = New-Object Net.HttpListener; $l.Prefixes.Add('http://localhost:' + $포트 + '/'); try { $l.Start() } catch { throw "포트 $포트 를 다른 시험이 쓰고 있습니다. -포트 8788 처럼 다른 번호를 주세요. 그냥 열면 남의 파일을 보게 됩니다." }
Write-Output "나란히 보기: http://localhost:$포트/cmp"
while ($l.IsListening) {
  $c = $l.GetContext(); $u = $c.Request.Url
  $q = @{}; $u.Query.TrimStart('?').Split('&') | ForEach-Object { $a = $_.Split('='); if ($a.Length -eq 2) { $q[$a[0]] = [Uri]::UnescapeDataString($a[1]) } }
  if ($u.AbsolutePath -eq '/cmp') { $p = 글 (Join-Path $여기 '나란히.html') }
  else {
    $p = 글 (Join-Path $여기 '..\index.html')
    if (-not $p.Contains($구글자리)) { throw 'index.html 에서 구글 스크립트 자리를 못 찾았습니다.' }
    $가짜 = (글 (Join-Path $여기 '가짜구글.js')).Replace('window.__탭 = 탭;', (글 (Join-Path $여기 '시험자료.js')) + "`nwindow.__탭 = 탭;")
    # 동작 시험은 통신 지연 1.5초를 건다 (검수 10번)
    $지연 = if ($q['test']) { '{const 원=window.fetch;window.fetch=async(...a)=>{await new Promise(r=>setTimeout(r,1500));return 원(...a)}}' } else { '' }
    $js = if ($q['test']) { 글 (Join-Path $여기 '동작시험.js') } else { 글 (Join-Path $여기 '화면이동.js') }
    $css = if ($시안 -and $q['css'] -match '^[\w가-힣-]+$') { 글 (Join-Path $시안 ($q['css'] + '.css')) } else { '' }
    $p = $p.Replace($구글자리, "<script>`n$가짜`n$지연`ninitGoogle();</script>").Replace('</style>', "$css</style>").Replace('</body>', "<script>$js</script></body>")
  }
  $b = (New-Object Text.UTF8Encoding $false).GetBytes($p); $c.Response.ContentType = 'text/html; charset=utf-8'
  try { $c.Response.OutputStream.Write($b, 0, $b.Length); $c.Response.Close() } catch {}
}
