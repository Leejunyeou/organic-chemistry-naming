# 유기화학 명명법

분자 구조를 보고 IUPAC 이름을 익히는 학습 사이트입니다. 8개 단원을 개념 → 타자 → 퀴즈 → 심화 테스트 순서로 공부합니다.

## 실행

Node.js 22.18 이상과 pnpm이 필요합니다.

- `pnpm install`: 처음 한 번
- `pnpm dev`: 개발 서버
- `pnpm test`: 채점 로직과 화학 데이터 검사
- `pnpm build`: `dist/`에 배포용 파일 생성

`dist/` 폴더를 정적 호스팅(GitHub Pages, Netlify, Cloudflare Pages 등)에 그대로 올리면 됩니다. 서버는 필요 없습니다.

## 배포 (GitHub Pages)

`main` 브랜치에 push하면 GitHub Actions(`.github/workflows/deploy.yml`)가 테스트와 빌드를 거쳐 GitHub Pages에 자동으로 올립니다. 진행 상황은 저장소의 **Actions** 탭에서 볼 수 있습니다.

처음 한 번만 저장소 **Settings → Pages**에서 **Source**를 `GitHub Actions`로 바꿔 주세요. 빌드가 상대 경로(`base: './'`)라 저장소 이름이 바뀌어도 따로 고칠 것은 없습니다.

사이트 주소: https://leejunyeou.github.io/organic-chemitry-naming/

## 어디를 고치면 되나요

| 파일 | 내용 |
| --- | --- |
| `src/data/units.ts` | 단원, 규칙 설명, 기본 문제 |
| `src/data/deepConcepts.ts` | 단원별 보충 규칙, 심화 개념, 심화 확인 문제 |
| `src/data/extraQuestions.ts` | 추가 문제. 정답과 오답 보기를 영문 이름으로만 적으면 그림·한글명·해설이 자동으로 만들어집니다 |
| `src/data/molecules.ts` | 분자 구조 그림 |
| `src/grading.ts` | 정답 판정, 관용명 허용 목록, 오답 원인 분류 |
| `src/typing.ts` | 받아쓰기 타자 판정(한글 조합, 한/영 자판) |
| `src/bookmarks.tsx` | 북마크 저장과 버튼 |
| `src/App.tsx`, `src/screens/` | 화면 |

학습 기록과 북마크는 사용자의 브라우저(localStorage)에만 저장됩니다.
