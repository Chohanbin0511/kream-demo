# 롤링페이퍼

링크를 받은 사람이 마음을 남기고, 도착한 편지를 한곳에서 모아 보는 개인 롤링페이퍼입니다.

참고한 오픈소스 흐름:

- [Rolligo/rolling](https://github.com/Rolligo/rolling): 로그인 없이 메시지를 남기고 이모지로 반응하는 롤링페이퍼
- [junjeeong/Rolling](https://github.com/junjeeong/Rolling): From, 관계, 폰트, 카드 목록, 상세 모달

## 사용 방법

- `/` 에서 도착한 편지를 봅니다.
- `/write` 링크를 공유하면 다른 사람이 메시지를 남길 수 있습니다.

## 로컬 실행

```bash
npm install
npm run dev
```

`DATABASE_URL`이 없으면 로컬 PGlite(`.pglite/`)를 사용합니다.
