# 칼정산 운영 폴더 (ops)

사이트를 만들고 고칠 때 쓰는 도구와 기록을 모아 둔 가지입니다. 웹사이트에는 올라가지 않습니다.

## 어디에 무엇이 있나

| 가지 | 내용 |
|---|---|
| `main` | 사이트 원본 |
| `gh-pages` | 실제로 공개되는 사본. `main`과 같은 내용이어야 합니다 |
| `ops` | 이 폴더. 화면 검사 도구와 오류 기록 |

- 공개 주소: https://judebridge3-code.github.io/kaljeongsan/
- 돈 기록(장부)과 사업 결정 기록은 이 저장소에 두지 않습니다. 비공개 Claude 문서에 있습니다.

## 사이트를 고친 뒤 반영하는 법

1. `main`에서 고치고 커밋합니다.
2. `git push origin main`
3. `git push origin main:gh-pages`

세 번째 단계를 빼먹으면 공개 주소에는 반영되지 않습니다.

## 화면 검사하는 법

`main`을 받은 폴더에서 임시 서버를 켜고, 이 가지의 검사 도구를 돌립니다.

    python3 -m http.server 8765 &
    NODE_PATH=<playwright가 설치된 node_modules> node tools/check-calculator.js
    NODE_PATH=<위와 같음> node tools/check-layout.js
    NODE_PATH=<위와 같음> node tools/check-navigation.js

- `check-calculator.js`: 계산 결과와 버튼 동작. 기준값은 100만 원을 넣었을 때 2.2%면 978,000원, 3.3%면 967,000원입니다.
- `check-layout.js`: 휴대폰 폭 390과 360에서 가로로 넘치지 않는지, 결과 숫자가 첫 화면 안에 있는지 봅니다.
- `check-navigation.js`: 첫 화면에서 계산기로 갔다가 로고로 돌아오는지 봅니다.

캡처는 `out/` 폴더에 생깁니다. 숫자만 보지 말고 캡처를 직접 열어 확인합니다.

주소는 `PAGE`(계산기)와 `BASE`(첫 화면), 캡처 폴더는 `OUT` 환경 변수로 바꿀 수 있습니다. 크롬 경로는 `/usr/bin/google-chrome`으로 적혀 있으니 환경이 다르면 고쳐야 합니다.

## 오류 기록

`study/` 폴더에 날짜별로 적습니다. 같은 실수를 되풀이하지 않으려고 둡니다.
