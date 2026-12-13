# 유기화학 명명법

분자 구조를 보고 IUPAC 이름을 익히는 학습 사이트입니다. 8개 단원을 개념 → 타자 → 퀴즈 → 심화 테스트 순서로 공부합니다.

## 실행

Node.js 24와 pnpm이 필요합니다. Vercel도 `package.json`의 `engines`(24.x)에 맞춰 Node 24로 빌드합니다.

- `pnpm install`: 처음 한 번
- `pnpm dev`: 개발 서버
- `pnpm test`: 채점 로직과 화학 데이터 검사
- `pnpm build`: `dist/`에 배포용 파일 생성

`dist/` 폴더를 정적 호스팅(GitHub Pages, Netlify, Cloudflare Pages 등)에 그대로 올리면 됩니다. 서버는 필요 없습니다.

## 배포 (Vercel)

이 저장소를 Vercel 프로젝트로 연결하면 `main` 브랜치에 push할 때마다 자동으로 빌드되어 올라갑니다. 설정은 Vercel이 찾은 Vite 기본값을 그대로 씁니다.

## 어디를 고치면 되나요

| 파일 | 내용 |
| --- | --- |
| `src/data/units.ts` | 단원, 규칙 설명, 기본 문제 |
| `src/data/functionalGroups.ts` | 작용기 우선순위 표, 단원별 작용기·치환기 구분 설명과 확인 문제 |
| `src/data/groupQuestions.ts` | 퀴즈에 섞는 작용기 문제(주요 작용기 찾기, 칠해진 부분의 역할) 생성 |
| `src/data/deepConcepts.ts` | 단원별 보충 규칙, 심화 개념, 심화 확인 문제 |
| `src/data/extraQuestions.ts` | 추가 문제. 정답과 오답 보기를 영문 이름으로만 적으면 그림·한글명·해설이 자동으로 만들어집니다 |
| `src/data/molecules.ts` | 분자 구조 그림 |
| `src/grading.ts` | 정답 판정, 관용명 허용 목록, 오답 원인 분류 |
| `src/draw.ts` | 퀴즈·심화 한 회차의 문제 수와 무작위 출제 방식 |
| `src/typing.ts` | 받아쓰기 타자 판정(한글 조합, 한/영 자판) |
| `src/highlight.ts` | 타자 화면에서 가리킨 이름 조각을 구조식에서 찾기 |
| `src/bookmarks.tsx` | 북마크 저장과 버튼 |
| `src/App.tsx`, `src/screens/` | 화면 |

학습 기록과 북마크는 사용자의 브라우저(localStorage)에만 저장됩니다.
