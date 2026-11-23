# TODO

할 일을 추가·수정·완료·삭제할 수 있는 간단한 풀스택 할 일 관리 앱입니다.
프론트엔드는 바닐라 JavaScript로, 백엔드는 Express REST API와 SQLite로 만들었습니다.

**데모:** https://phurbu03.github.io/todo/
> 데모 페이지는 서버 없이 동작하도록 데이터를 브라우저(localStorage)에 저장하는 정적 버전입니다. 이 저장소의 코드는 Express + SQLite 서버 버전입니다.

## 주요 기능

- 할 일 추가 (빈 값은 저장하지 않음, 최대 200자)
- 체크박스로 완료/미완료 전환
- 제목을 클릭해서 바로 수정 (Enter 저장, Esc 취소)
- 삭제, 완료 항목 한 번에 삭제
- 전체 / 진행 중 / 완료 필터
- 남은 할 일 개수 표시

## 기술 스택

| 구분 | 사용 기술 |
|---|---|
| 프론트엔드 | HTML, CSS, JavaScript (Fetch API) |
| 백엔드 | Node.js, Express |
| 데이터베이스 | SQLite (Node.js 내장 `node:sqlite`) |

## 실행 방법

Node.js **22.5 이상**이 필요합니다(내장 SQLite 모듈 사용).

```bash
npm install
npm start        # http://localhost:3000
npm run dev      # 파일 변경 시 자동 재시작
```

데이터는 `data/todos.db`에 저장되며, 처음 실행할 때 자동으로 만들어집니다.

## API

| 메서드 | 경로 | 설명 | 요청 본문 |
|---|---|---|---|
| `GET` | `/api/todos` | 전체 목록 (최신순) | – |
| `POST` | `/api/todos` | 할 일 추가 → `201` | `{ "title": "장보기" }` |
| `PATCH` | `/api/todos/:id` | 제목·완료 여부 수정 | `{ "title": "...", "completed": true }` (둘 중 하나만 보내도 됨) |
| `DELETE` | `/api/todos/:id` | 삭제 → `204` | – |

응답 예시:
```json
{ "id": 1, "title": "장보기", "completed": false, "createdAt": "2026-08-13 10:00:00" }
```

오류가 나면 `400`(제목이 비어 있음) 또는 `404`(없는 id)와 함께 `{ "error": "..." }`를 돌려줍니다.

## 폴더 구조

```
server.js          Express 서버, REST API, SQLite 테이블 생성
public/
  index.html       화면 구조
  style.css        스타일
  app.js           API 호출과 화면 렌더링, 필터, 인라인 수정
```
