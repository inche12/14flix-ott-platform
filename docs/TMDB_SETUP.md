# TMDB API 설정 및 키 관리 가이드

- **TMDB API 설정 페이지**: https://www.themoviedb.org/settings/api

## 로컬 개발 환경에 API 키 저장 방법 (Git 비공개 유지)

실제 API 키는 보안을 위해 소스코드에 직접 하드코딩하지 않고, Git에서 무시되는 `frontend/.env.local` 파일이나 브라우저 `/settings` 화면에 저장합니다.

### 방법 1: 브라우저 설정창에 바로 입력 (가장 빠름)
1. `http://localhost:5173/settings` 접속
2. 맨 위 **TMDB API 연동** 입력칸에 API 키(v3) 또는 API 읽기 액세스 토큰(v4) 붙여넣기
3. **연결 및 최신작 불러오기** 클릭

### 방법 2: `frontend/.env.local` 파일에 저장 (자동 로드)
PowerShell에서 아래 명령어를 실행한 뒤 `npm run dev`를 재시작하면 매번 입력하지 않아도 자동 연동됩니다.

```powershell
Set-Content -Path "C:\Users\user\Desktop\종프\ott-platform\frontend\.env.local" -Value "VITE_TMDB_API_KEY=여기에_API_키_붙여넣기"
```
