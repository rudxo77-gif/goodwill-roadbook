# 굿윌 로드북

굿윌스토어 송파점의 차량운행일지 · 근무상황부 · 출장명령서 · 결재 웹앱입니다.

- 앱: https://rudxo77-gif.github.io/goodwill-roadbook/
- 사용 설명서: https://rudxo77-gif.github.io/goodwill-roadbook/intro.html

## 구조
- 화면: 이 저장소(GitHub Pages). `index.html`, `app.js`, `sw.js`(설치·오프라인), `manifest.webmanifest`
- 데이터: Supabase (RPC 함수로만 접근, 공개용 키만 이 저장소에 있음)
- 계기판 사진 · 계기판 숫자 읽기 · 출장명령서 PDF: Google Apps Script 웹앱(doPost)

관리자 키가 들어 있는 `Code.gs`는 이 저장소에 올리지 않습니다.
