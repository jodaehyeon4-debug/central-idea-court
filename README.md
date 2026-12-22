# 중심아이디어 법정

초등학생이 IB PYP **중심아이디어**를 한 문장으로 쓰면 부엉 판사가 판결하는 수업용 웹게임입니다.
사실은 구슬, 큰 생각은 구슬을 꿰는 실.

**바로 하기:** https://jodaehyeon4-debug.github.io/central-idea-court/

## 할 수 있는 것

- **이야기 재판**: 탐구 주제마다 한 사건씩, 모두 여섯 사건. 사실을 꿰어 큰 생각을 세우고 검사의 반박을 증거로 뒤집습니다.
- **정식 재판**: 우리 단원의 중심아이디어를 써서 기각, 재심, 합격, 명판결을 받습니다. 재판 중에 두 번까지 고칠 수 있습니다.
- **연습실**: 사건 의뢰, 흠 찾기, 판사 체험, 사다리 오르기
- **선생님 도구**: 문장을 띄우고 다 함께 투표하는 '우리 반 법정', 단원 사건을 주소와 QR 코드로 보내는 '의뢰서 만들기'

## 알아 둘 점

- 로그인과 API 키가 필요 없습니다. 기록은 쓰는 기기에만 저장되고 어디로도 보내지 않습니다. 실제 이름 대신 별명을 쓰세요.
- 판사는 문장의 모양을 읽는 규칙입니다. AI가 쓴 학생풍 문장 150개를 처음 보여 주었을 때 87.3%를 맞혔습니다. 실제 학생 문장으로는 아직 재지 않았으니, 연습용으로 쓰고 평가는 선생님이 해 주세요.
- 판결 기준은 IB PYP 자료와 개념기반 교육과정 연구를 바탕으로 이 앱이 정한 것입니다. IB의 공식 채점표가 아닙니다.

## 구글 앱스 스크립트로 쓰기

`dist/`의 파일 8개를 붙여 넣으면 됩니다. [설치 안내](dist/설치안내.md)

## 고치기

```
python3 build.py             # src와 assets를 합쳐 index.html, preview, dist를 만듭니다
node test.js                 # 판례 395문장
node validate.js             # 연구 예시 12문장
node qa/engine_rules.js
node qa/engine_fuzz.js
python3 qa/deep.py           # 화면 전체 시험 (Playwright 필요)
```

| 파일 | 하는 일 |
|---|---|
| `src/lang.js` | 조사와 어미를 나눠 읽기 |
| `src/judge.js` | 판결 |
| `src/data.js` | 판례 72건 |
| `src/story.js` | 이야기 재판 대본 |
| `src/app.js`, `style.css`, `index.html` | 화면과 놀이 |

지금까지의 과정은 [진행기록](docs/진행기록.md)에 있습니다.

## 함께 쓴 것

- 제목 글꼴 Black Han Sans (SIL Open Font License, `docs/licenses/`)
- qrcode-generator 2.0.4, Kazuhiko Arase (MIT License)
