[Українська](README.md) · [Русский](README.ru.md) · [English](README.en.md) · [中文](README.zh.md) · [日本語](README.ja.md) · **한국어**

# 인생 스킬 트리

MMORPG 특성 트리 모양의 진로 내비게이터입니다. 원의 중심은 9학년(중학교 졸업)이고, 그 바깥으로 고등학교, 직업학교, 전문대, 대학교, 석사, 박사 고리가 이어지며, 가장 바깥에 직업들이 있습니다. 이미 할 수 있는 것을 체크하고 목표 직업을 고르면 그곳까지 가는 길이 보입니다. 무엇을 배워야 하는지, 대략 몇 년이 걸리는지, 선택한 나라에서 급여가 얼마인지 알 수 있습니다.

현재 데이터베이스에는 직업 372개, 스킬 512개, 국가 30개가 들어 있습니다. 사이트는 러시아어, 우크라이나어, 영어, 중국어, 일본어, 한국어를 지원하며, 오른쪽 위에서 언어를 고를 수 있습니다.

## 여는 방법

- **온라인:** https://legboss.github.io/Life-skill-tree/
- **로컬:** 저장소를 내려받아 `site/index.html`을 더블클릭하세요. 인터넷은 글꼴을 불러올 때만 필요합니다.

## 구성

```
data/                 전체 데이터베이스, 일반 JSON 파일
  levels.json         교육 단계 고리와 기간(년)
  skills.json         스킬: 배울 내용, 단계, 선행 스킬
  professions.json    직업과 급여 계수
  countries.json      국가, 평균 급여, 직업별 보정
  salary-sources.json 자동 수집용 공개 급여 출처
  i18n/ui.json        모든 언어의 화면 문구
  i18n/<언어>.json     스킬·직업·단계·국가 번역 (ru, en, zh, ja, ko)
site/
  index.html          페이지 본체
  data.js             아래 명령으로 data/에서 생성됨, 직접 수정하지 마세요
tools/
  build.mjs           데이터 검증 및 site/data.js 생성
  update-salaries.mjs 로컬 AI 모델로 급여 수집
```

Node.js 18 이상만 있으면 되고, 따로 설치할 패키지는 없습니다.

```
node tools/build.mjs           데이터 검증 후 site/data.js 생성
node tools/build.mjs --check   검증만
```

데이터 변경은 모두 자동으로 검사됩니다. GitHub가 pull request마다 같은 검증을 실행합니다. id 오타, 존재하지 않는 스킬, 순환, 중심에서 바깥으로 향하지 않는 경로를 잡아내고, 번역되지 않은 스킬과 직업도 알려 줍니다. `main`에 병합되면 사이트가 자동으로 게시됩니다.

## 참여하기

직업에 단계를 추가하거나, 새 직업을 넣거나, 급여나 번역을 고치는 일은 누구나 할 수 있습니다. 파일을 직접 다루고 싶지 않다면 "직업 단계 제안" 템플릿으로 Issue를 열기만 하면 됩니다. 예시가 포함된 자세한 설명은 [CONTRIBUTING.md](CONTRIBUTING.md)(우크라이나어, [러시아어판](CONTRIBUTING.ru.md))에 있습니다.

데이터베이스의 기본 언어는 우크라이나어입니다. `data/`의 이름과 설명은 우크라이나어로 작성합니다. 스킬이나 직업을 추가할 때 `data/i18n/<언어>.json`에 번역을 바로 넣어도 되고, 비워 둬도 됩니다. 빌드할 때 빠진 번역이 표시되고 누군가 번역해 줄 것입니다.

## 급여와 AI

직업별 급여는 국가 평균 급여에 대략적인 계수를 곱한 값입니다. 정확한 수치가 알려진 경우 `countries.json`의 `salaries` 필드에 저장되며 추정값보다 우선합니다.

로컬 모델(Ollama, LM Studio 등)로 자동 수집할 수 있습니다:

```
node tools/update-salaries.mjs UA
```

Windows에서는 `update-salaries.bat`를 실행해도 됩니다. 스크립트는 `salary-sources.json`의 페이지를 읽고, 모델에게 수치와 정확한 인용문을 함께 뽑게 한 뒤, 인용문이 실제로 페이지에 있는 수치만 받아들입니다. 결과는 먼저 제안으로 `data/salary-proposals/`에 저장되고, 검토한 뒤에 `--apply`로 데이터베이스에 반영합니다.

## 계획

- 캐릭터 카드: 체크한 스킬에 따른 레벨과 클래스, 업적.
- 휴대폰에 맞는 버전.
- 퀘스트: 각 스킬을 작은 과제로 나누기.

## 라이선스

코드: MIT(`LICENSE`). `data/`의 데이터: CC BY-SA 4.0(`data/LICENSE.md`). 출처를 밝히고 변경 사항을 같은 조건으로 공유하면 자유롭게 사용하고 수정할 수 있습니다.
