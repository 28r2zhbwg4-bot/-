# 훅다발 (Hookdabal) 랜딩 사이트

코치·튜터·컨설턴트의 롱폼 영상 1편을 숏폼 3편으로 재가공해 무료 샘플로 보내드리는 숏폼 콘텐츠 대행 '훅다발'의 공개 랜딩 페이지입니다.

- 라이브: https://28r2zhbwg4-bot.github.io/-/
- 프레임워크: Next.js 16 (App Router) + React 19 + Tailwind 4 + shadcn UI
- 호스팅: GitHub Pages (정적 export, 서버 없음) — `main` 브랜치의 `docs/` 폴더를 Pages 소스로 배포합니다. `docs/`는 `out/` 빌드 결과물을 복사한 것입니다.

## 이 사이트에서 하는 일

- 무료 샘플 오퍼(롱폼 1편 → 숏폼 3편, 5영업일 내 전달, 선착순 10곳, 약정 없음)와 런치 요금제 3단계(스타터·그로스·프로) 안내
- 콘텐츠 접수 폼: 이름/채널명, 회신 이메일(필수), 연락처·SNS/채널 핸들(선택), 원본 영상 링크, 주제, 대상 고객, 원하는 행동, 참고사항, 정보 사용 동의(필수)
- 폼 전송: [FormSubmit](https://formsubmit.co/) AJAX(`https://formsubmit.co/ajax/hookdabal.official@gmail.com`)로 접수 내용을 이메일로 전달합니다. 온라인 전송이 막히면 같은 내용이 채워진 `mailto:hookdabal.official@gmail.com` 링크로 이메일 앱을 열어 보낼 수 있습니다.

## 로컬 개발

```bash
npm install
npm run dev      # http://localhost:3000
npm run typecheck
npm test
```

정적 빌드(배포와 동일한 조건):

```bash
NEXT_PUBLIC_BASE_PATH=/- \
NEXT_PUBLIC_APP_URL=https://28r2zhbwg4-bot.github.io/- \
SKIP_ENV_VALIDATION=1 POLSIA_STATIC_CHECK=1 SEO_INDEXABLE=true \
npm run build    # 결과물: out/
rm -rf docs && mkdir docs && cp -a out/. docs/   # Pages가 서빙하는 docs/ 갱신
```

`next.config.ts`의 정적 export 설정은 `next.user-config.ts`(`output: 'export'`, `basePath`, `trailingSlash`)에 있습니다.

> 참고: GitHub App 토큰에는 `workflows` 권한이 없어 Actions 워크플로 파일을 푸시할 수 없어, 저장소 `docs/` 폴더를 Pages 소스로 쓰는 방식(브랜치 배포)으로 설정했습니다. 나중에 Actions 배포로 바꾸려면 `deploy/github-pages-workflow.yml`을 `.github/workflows/deploy.yml`로 옮겨 푸시하고 Pages 소스를 GitHub Actions로 변경하세요.

## 참고

- 이 폴더는 Polsia에서 내려받은 기존 사이트 코드에서 출발했습니다. Polsia 서버용 API(`/api/content-submissions`, Prisma 모델)는 정적 호스팅에는 쓰이지 않아 `src/server/api/`에 보관해 두었습니다(서버 배포 시 재연결 가능).
- 문의 이메일은 `src/lib/brand.ts`의 `contactEmail` 한 곳에서 바꿀 수 있습니다.
