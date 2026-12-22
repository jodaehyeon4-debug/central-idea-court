/**
 * 중심아이디어 법정 — Google Apps Script 웹앱
 * 학생은 웹앱 주소만 열면 로그인 없이 씁니다. 판결은 앱 안의 규칙 판사가 내려서 API 키가 필요 없고, 학생 글은 서버로 보내지 않습니다.
 * 파일 구성: Code.gs, index, assets_1 ~ assets_6 (HTML 파일 7개)
 */
function doGet(e) {
  var t = HtmlService.createTemplateFromFile('index');
  // 선생님이 만든 의뢰서 주소(?c=...). 영문·숫자·-·_ 말고는 모두 버린다.
  var c = (e && e.parameter && e.parameter.c) ? String(e.parameter.c) : '';
  t.caseParam = c.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 1700);
  t.appUrl = '';
  try { t.appUrl = ScriptApp.getService().getUrl() || ''; } catch (err) {}
  return t.evaluate()
    .setTitle('중심아이디어 법정')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}
