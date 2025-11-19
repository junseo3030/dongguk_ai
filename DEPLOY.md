# 배포 가이드

이 프로젝트는 Next.js로 만들어졌으며, localhost:3000뿐만 아니라 다른 도메인에서도 작동합니다.

## 배포 방법

### 1. Vercel 배포 (가장 쉬운 방법)

1. [Vercel](https://vercel.com)에 가입/로그인
2. "New Project" 클릭
3. GitHub 저장소 연결 또는 코드 업로드
4. 자동으로 배포됨
5. `your-project.vercel.app` 같은 도메인에서 접근 가능

### 2. 다른 호스팅 서비스

#### Netlify
```bash
npm run build
# Netlify에 빌드된 .next 폴더 업로드
```

#### 자체 서버
```bash
# 빌드
npm run build

# 프로덕션 서버 실행
npm start
# 기본적으로 포트 3000에서 실행
```

### 3. 환경 변수 설정

배포 시 필요한 환경 변수가 있다면 호스팅 서비스의 설정에서 추가하세요.

## 로컬 개발

```bash
# 개발 서버 실행 (localhost:3000)
npm run dev

# 프로덕션 빌드 테스트
npm run build
npm start
```

## 주의사항

- 배포 후에도 모든 기능이 정상 작동합니다
- localStorage는 브라우저에 저장되므로 각 사용자별로 독립적입니다
- 배경음악은 사용자 상호작용 후에만 재생됩니다 (브라우저 정책)

