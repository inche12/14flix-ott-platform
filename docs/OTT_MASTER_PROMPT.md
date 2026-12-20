# 14FLIX — Netflix-Inspired Multi-Cloud OTT Platform 마스터 프롬프트 & 구축 명세서 (v3.1)

> KT Cloud TechUp 종합프로젝트 (**일사천리 팀**) — 최신 넷플릭스형 OTT UX + TMDB 실시간 최신작/예고편 연동 + 실제 HLS/ABR 스트리밍 + QoE 계측 + 멀티클라우드 DR + AIOps 관제 + GitHub/Vercel 배포 통합 명세서

---

## 1. 역할 및 프로젝트 목적
너는 시니어 풀스택 개발자, 클라우드 인프라 아키텍트, 미디어 스트리밍 엔지니어, UI/UX 디자이너다.
KT Cloud TechUp 종합프로젝트에서 사용할 넷플릭스 스타일의 독립 브랜드 OTT 웹 서비스(**기본 브랜드명: `14FLIX`**, 슬로건: `NO BUFFERING · 일사천리 MULTI-CLOUD OTT`, 런타임 커스터마이징 가능)를 구축한다.

본 프로젝트의 핵심 목적은 단순 UI 클론이 아니라 다음 인프라·미디어·AI 기술을 실제 트래픽과 영상 스트림으로 검증하는 것이다.
- **AWS(Primary) · GCP(Standby) 멀티클라우드 서비스 연속성 및 DR**
- **Multi-AZ 고가용성 및 Origin 장애 전환(Failover)**
- **실제 HLS 기반 VOD(ABR) 및 OBS → MediaMTX → FFmpeg 실시간 라이브 스트리밍**
- **브라우저 QoE(Quality of Experience) 실시간 계측 및 내보내기(JSON/CSV)**
- **AI-01(트래픽 수요 예측), AI-02(네트워크·영상 품질 예측), AI-03(장애 원인 분석) 연동 인터페이스**
- **온프레미스 Network Lab(`tc/netem`, Virtual Cell A/B, Envoy) 연동 네트워크 품질 열화 및 경로 전환 실험**
- **KT Cloud 독립 NOC(Prometheus · Grafana · Loki · Alertmanager) 기반 통합관제 및 운영 자동화**

---

## 2. 참고 GitHub 저장소 및 오픈소스 거버넌스

### 2-1. UI/아키텍처 참고 저장소
- `code-with-antonio/nextjs-netflix-clone` (MIT) — 레이아웃 패턴 참고, 독립 재작성
- `jason-liu22/netflix-clone-react-typescript` (라이선스 불명확 → 코드 복제 금지, UI 구조만 참고)
- `CharlesXstorm/conflix` (라이선스 확인 필요 → 코드 복제 금지)
- `poly-30/netflix-clone` (라이선스 불명확 → 코드 복제 금지)

### 2-2. 핵심 오픈소스 스택
| 분류 | 오픈소스 | 라이선스 | 역할 |
|---|---|---|---|
| 플레이어 | `video-dev/hls.js` | Apache-2.0 | 브라우저 HLS 재생, ABR 제어, 세그먼트/대역폭 이벤트 계측 |
| 캐러셀 | `davidjerleke/embla-carousel` | MIT | PC 드래그·좌우 플로팅 버튼·모바일 터치 스와이프 캐러셀 |
| 시각화 | `recharts/recharts` | MIT | `/lab` 관리자 화면 실시간 QoE·처리량·버퍼 차트 |
| 아이콘 | `lucide-icons/lucide` | ISC | 경량 UI/플레이어 아이콘 |
| 라이브 중계 | `bluenviron/mediamtx` | MIT | RTMP/SRT 수신, HLS 송출, Prometheus 메트릭 노출 |
| 인코딩 | `FFmpeg/FFmpeg` | LGPL-2.1+ / GPL-2.0+ | 다중 화질(360p/480p/720p/1080p) HLS ABR 패키징 |
| 방송 송출 | `obsproject/obs-studio` | GPL-2.0 | 온프레미스 송출센터 라이브 스트림 송출 |
| 부하 테스트 | `grafana/k6` | AGPL-3.0 | API 및 HLS Manifest/Segment 부하 테스트 |
| E2E 테스트 | `microsoft/playwright` | Apache-2.0 | PC(1920/1366) 및 모바일(360/390/430/768) 반응형·재생 검증 |

**거버넌스 규칙**
1. 라이선스가 불명확한 저장소의 코드는 복제하지 않고 독립 작성한다.
2. 실제 Netflix 로고·상표를 무단 사용하지 않으며, 모든 오픈소스 출처는 `THIRD_PARTY_NOTICES.md`에 기록한다.
3. 실제 API 키, 토큰, DB 비밀번호 등 인증정보는 절대 Git에 커밋하지 않는다(`.gitignore`로 `.env`, `.env.local` 차단, 배포 시 Vercel 환경변수 `VITE_TMDB_API_KEY`로 주입).

---

## 3. 기술스택
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router v6, Zustand, Lucide React, `hls.js`, `embla-carousel-react`, `recharts`
- **External Metadata API (비상업 교육용)**: TMDB (The Movie Database) REST API v3
- **Frontend Hosting (데모/공유)**: GitHub (`inche12/14flix-ott-platform`) + Vercel 자동 배포 (`frontend/vercel.json` SPA Rewrite + `frontend/src/vite-env.d.ts`)
- **Backend (Phase 3)**: Node.js, Express, TypeScript, Zod, MySQL/MariaDB, REST API, JWT/OIDC 인증, `prom-client`
- **Streaming (Phase 2/4)**: HTML5 Video, HLS (`.m3u8` + `.ts`/fMP4), FFmpeg, OBS Studio, MediaMTX, Nginx
- **Infrastructure (Phase 5/6)**: Docker, Docker Compose, Kubernetes(EKS/GKE), Terraform, Ansible, GitHub Actions, Argo CD
- **Monitoring**: KT Cloud 독립 NOC(Prometheus, Grafana, Loki, Alertmanager, OpenTelemetry)

---

## 4. UI/UX 디자인 요구사항 (최신 넷플릭스형 고도화 완료)
- 기본 배경 `#141414`, 카드 서피스 `#1F1F1F`, 강조색 `#E50914`, 텍스트 `#FFFFFF` / `#B3B3B3`
- **상단 내비게이션 (`MainLayout.tsx`, `BrandLogo.tsx`)**:
  - 스크롤 시 투명→불투명 전환, 활성 메뉴 알약형(`rounded-full bg-white/20`) 강조
  - **NETFLIX식 하단 오목 곡선(아치형) SVG 워드마크(`BrandLogo.tsx`)**: `brand.brandName`(`14FLIX`)과 `primaryColor`를 동적으로 렌더링하되 하단이 오목하게 올라가는 시네마틱 로고 표현
  - 메뉴: `14FLIX` 로고, 홈, 시리즈, 영화, LIVE, 내가 찜한 콘텐츠, 검색, 알림(Bell), Lab, 설정, 프로필
- **메인 대형 히어로 배너 (`HeroBanner.tsx`)**:
  - 둥근 카드형(`rounded-2xl`) 시네마틱 배너 + 좌측/하단 다크 비네트
  - 알약형 `▶ 재생` / `상세 정보` 버튼, 연령 등급 배지, 우측 하단 `NO BUFFERING · 일사천리 MULTI-CLOUD OTT` 배지
  - **공식 예고편 자동 미리보기**: TMDB 연동 시 배너 이미지 표시 1초 후 음소거·반복 예고편으로 부드럽게 크로스페이드 + 우측 하단 **소리 켜기/음소거(`🔇`/`🔊`)** 및 **미리보기 일시정지/재생(`⏸`/`▶`)** 버튼 제공
- **가로 스와이프 캐러셀 & 배지 분포 규칙 (`ContentCarousel.tsx`, `Top10Carousel.tsx`)**:
  - `embla-carousel-react` 기반 터치/마우스 드래그 + 양쪽 끝 플로팅 반투명 `<` `>` 스와이프 버튼
  - **넷플릭스형 배지 분포(`badgeMode`)**:
    - `화제의 한국 시리즈 · 영화` (`badgeMode="all-watch-now"`): 모든 카드 하단에 빨간 태그 + 흰색 **`지금 시청하기`** 배지 표시
    - 그 외 일반 장르 줄 (`badgeMode="sparse"`, 기본값): 결정론적 해시 기반으로 약 20%만 `지금 시청하기`, 약 20%는 빨간 태그만, 약 60%는 배지 없이 깔끔하게 표시
    - `시청 중인 콘텐츠` (`badgeMode="none"`): 하단 배지 숨기고 이어보기 진행률 바만 표시
  - **홈 화면 다중 장르 행 구성 & 중복 제거 (`HomePage.tsx`)**: `pickDistinct()`로 행 간 중복을 최소화하며 `시청 중인 콘텐츠`, `오늘 대한민국의 TOP 10 콘텐츠`, `최신 개봉 · 인기 영화`, `인기 애니메이션`, `화제의 한국 시리즈 · 영화`, `전 세계 예능 · 코미디가 다 모였다!`, `실시간 LIVE 방송 · 네트워크 실험`, `블록버스터 영화`, `가족이 함께 보기 좋은 영화`, `흥미진진한 미국 영화 · 스릴러` 순으로 배치
  - **TOP 10 풀하이트 SVG 숫자 & 겹침 흐림 디테일**: 포스터 높이와 맞춘 대형 SVG 아웃라인 숫자(`1~10`) 우측 끝에 그라데이션 페이드 마스크를 적용하고, 포스터 좌측 경계에 깊은 그림자(`shadow-[-18px_0_26px_rgba(0,0,0,0.92)]`)를 주어 숫자와 포스터가 겹치는 입체감을 구현 (2자리 숫자 `10`에서도 포스터 너비와 `aspect-[2/3]` 비율을 `shrink-0`으로 균일 고정)
- **영화/시리즈 전용 큐레이션 (`CatalogPage.tsx`)**:
  - `/movies`, `/series` 진입 시 `오늘 대한민국의 TOP 10 영화/시리즈`, `블록버스터`, `가족이 함께 보기 좋은 영화`, `호러 · 스릴러`, `인디 · 드라마`, `화제의 한국 작품`(`all-watch-now`) 등 넷플릭스형 다중 카테고리 가로 캐러셀 제공
- **호버 확대 미니 프리뷰 카드 (`HoverPreviewCard.tsx`)**:
  - PC에서 카드에 0.3초 마우스 호버 시 `createPortal`로 캐러셀 클리핑 없이 화면 위로 확대 팝업
  - 상단 미니 HLS 음소거 프리뷰(오프라인 시 배너 줌 폴백) + 하단 다크 패널(원형 `▶ 재생` · `+`/`✓ 찜하기` · `👍 좋아요` · `⌄ 상세 모달` + 연령 배지 + `HD` + 장르)
- **모바일 반응형 웹 (360px, 390px, 430px, 768px)**:
  - 별도 앱 없이 동일 소스·동일 URL로 PC/모바일 자동 대응, 하단 고정 탭바(`홈 / 검색 / LIVE / MY`) + iOS Safari `env(safe-area-inset-bottom)` 대응

---

## 5. TMDB API 연동 및 배포 환경변수 구성

### 5-1. TMDB API 키 발급 절차
1. **TMDB API 설정 페이지 접속**: `www.themoviedb.org/settings/api`
2. 무료 회원가입/로그인 후 **API 키 요청 (`click here`)** → **Developer Plan (Free, 월 요금 무료)** 선택
3. 신청서 작성 (`14FLIX OTT Demo`, `localhost:5173`, `Educational multi-cloud OTT streaming demo project for KT Cloud TechUp. Non-commercial.`) 후 제출
4. 발급된 **API 키(v3, 32자리)** 또는 **API 읽기 액세스 토큰(v4)** 확인

### 5-2. 보안 키 저장 방식 (Git 유출 방지)
- `.gitignore`에 `.env`, `.env.local`, `.env.*.local`을 등록해 공개 저장소 커밋을 차단한다.
- **배포 환경 (Vercel)**: Vercel 프로젝트 **Settings → Environment Variables**에 `VITE_TMDB_API_KEY`(Type: `Config`, Environment: `Production`) 등록 후 캐시 없이 **Redeploy** → 방문자(멘토·팀원)는 키 입력 없이 즉시 최신 영화 112편 및 예고편 확인 가능
- **로컬 환경 (방법 A — 파일 자동 로드)**: `ott-platform/frontend/.env.local`에 `VITE_TMDB_API_KEY=<발급받은_키>` 저장 후 `npm run dev` 재시작
- **로컬 환경 (방법 B — 브라우저 로컬 저장)**: `/settings` 맨 위 **TMDB API 연동** 입력칸에 키 붙여넣기 → 브라우저 `localStorage`에만 저장

### 5-3. 연동 아키텍처 및 호출 엔드포인트 (`src/services/tmdbService.ts`, `src/stores/useCatalogStore.ts`)
- **듀얼 인증 지원**: 입력값이 `eyJ...`(50자 초과)이면 v4 Bearer 헤더(`Authorization: Bearer ...`), 짧은 32자 키이면 v3 쿼리(`?api_key=...`)로 자동 분기
- **병렬 카탈로그 실시간 조회 (한국어 `language=ko-KR`)**:
  - `GET /3/trending/all/week?language=ko-KR` → 메인 Hero 배너 & 오늘 대한민국의 TOP 10
  - `GET /3/movie/now_playing?language=ko-KR&region=KR` → 최신 개봉 · 인기 영화
  - `GET /3/discover/tv?with_genres=16&sort_by=popularity.desc&language=ko-KR` → 인기 애니메이션
  - `GET /3/discover/tv?with_original_language=ko&sort_by=popularity.desc&language=ko-KR` → 화제의 한국 시리즈
  - `GET /3/discover/movie?with_original_language=en&with_genres=28|53&page=2&sort_by=popularity.desc&language=ko-KR` → 흥미진진한 미국 영화 · 스릴러
  - `GET /3/discover/tv?with_genres=10764|35&sort_by=popularity.desc&language=ko-KR` → 전 세계 예능 · 코미디
  - 이미지 CDN: 와이드 배너 `w1280`, 세로 포스터 `w500`
- **메인 배너 공식 예고편 자동 조회**:
  - `GET /3/{movie|tv}/{id}/videos?language=ko-KR` (한국어 예고편 없을 시 `en-US` 자동 폴백) → 공식 `Trailer` / `Teaser` YouTube 키 추출 후 `youtube-nocookie.com` 무음 자동 미리보기 재생
- **폴백 및 본편 재생 분리 원칙**:
  - TMDB 키가 없거나 오프라인이면 `frontend/public/artwork/*.svg` 로컬 아트워크 + 내장 카탈로그로 즉시 폴백
  - TMDB 예고편은 **홈 Hero 배너 미리보기 전용**이며, 실제 **재생(`/watch/:id`)**은 반드시 `hls.js` 기반 실제 HLS(`.m3u8`) 스트리밍 + ABR + QoE 수집으로 동작한다.

---

## 6. 런타임 브랜드 커스터마이징
`/public/brand.json`에서 브랜드 구성을 로드하고 CSS Custom Properties(`--brand-primary`, `--brand-bg`, `--brand-surface`)로 즉시 반영한다.
- 필수 필드: `brandName`, `shortName`, `logoUrl`, `faviconUrl`, `primaryColor`, `backgroundColor`, `heroBanner`, `copyrightText`, `defaultLanguage`, `navigationItems`, `featureFlags`
- 기본 서비스명: **`14FLIX`** (`/settings`에서 실시간 변경·미리보기·`brand.json` 내보내기 가능)

---

## 7. 필수 라우트 구성
| 경로 | 설명 | 접근 권한 |
|---|---|---|
| `/` | 메인 홈 (예고편 Hero, 시청 중, TOP 10, 다중 장르 캐러셀, LIVE) | 전체 |
| `/login` | 로그인 (로컬 MVP 모의 인증 + 관리자/일반 원클릭 데모 로그인) | 전체 |
| `/profiles` | 넷플릭스형 프로필 선택 화면 | 인증 사용자 |
| `/movies` | 영화 카탈로그 + 다중 카테고리 캐러셀 | 전체 |
| `/series` | 시리즈 카탈로그 + 다중 카테고리 캐러셀 | 전체 |
| `/live` | 실시간 LIVE 방송 목록 + 상태 배지 + 재연결 UX | 전체 |
| `/search` | 실시간 키워드/장르 검색 | 전체 |
| `/my-list` | 내가 찜한 콘텐츠 | 전체 |
| `/watch/:id` | 전체화면 HLS VOD/LIVE 플레이어 + 실시간 QoE HUD + 커스텀 `.m3u8` 테스터 | 전체 |
| `/settings` | TMDB API 연동 + 브랜드 커스터마이저 + 멀티클라우드 Origin 선택 | 전체 |
| `/lab` | 네트워크·DR·QoE 실험 대시보드 (Recharts + JSON/CSV 내보내기 + AI 상태) | **인증된 관리자 전용** |

---

## 8. GitHub & Vercel 배포 구성 (PC·모바일 외부 공유)
- **GitHub 저장소**: `github.com/inche12/14flix-ott-platform` (`main` 브랜치, SHA-1)
- **Vercel 설정**:
  - `Root Directory`: `frontend`, `Application Preset`: `Vite`
  - `frontend/vercel.json`: SPA 새로고침 404 방지를 위해 모든 경로(`/(.*)`)를 `/index.html`로 Rewrite
  - `frontend/src/vite-env.d.ts`: `/// <reference types="vite/client" />` 선언으로 `tsc && vite build` 시 `ImportMeta.env` 타입 오류 방지
  - `Environment Variables`: `VITE_TMDB_API_KEY` (`Config`, `Production`) 등록
  - 배포 주소(`14flix-ott-platform.vercel.app`) 하나로 PC 웹과 모바일 웹 앱 화면 모두 자동 제공되며, 이후 `git push` 시 자동 재배포됨

---

## 9. VOD · LIVE 스트리밍 & QoE 계측 규격
- **VOD**: `hls.js` 우선 + Safari Native HLS 폴백, 다중 화질(360p/480p/720p/1080p) 자동/수동 ABR 전환, 재생속도(0.5x~2.0x), ±10초 탐색, 음량/전체화면/자막, 이어보기 저장, 지수 백오프 재시도
- **LIVE**: `OBS → MediaMTX Ingest Relay(Active/Standby, SRT) → FFmpeg(ABR) → AWS Origin A / GCP Origin B HLS → CDN → Web Player`
- **QoE 수집 19개 항목**: `session_id`, `experiment_id`, `content_id`, `device_type`, `browser_type`, `timestamp`, `startup_time_ms`, `buffering_count`, `buffering_duration_ms`, `buffer_length_sec`, `current_bitrate_kbps`, `estimated_throughput_kbps`, `segment_download_time_ms`, `playback_error_count`, `dropped_frames`, `quality_switch_count`, `playback_position_sec`, `playback_state`, `serving_region`, `serving_cloud`
- 브라우저가 알 수 없는 실제 RTT/패킷 손실/기지국 정보는 임의 생성하지 않으며, `experiment_id` + `timestamp`로 온프레미스 `tc/netem` 로그와 조인한다.
- Prometheus 집계 지표에는 `session_id` 같은 고카디널리티 Label을 사용하지 않는다.

---

## 10. AI 연동 인터페이스 (Decoupled Contracts)
AI 서버 미연동/미학습 상태에서도 영상 재생·기본 HPA·장애 전환은 100% 독립 동작하며 임의의 가짜 정확도·확률을 표시하지 않는다.
- **AI-01 (예측형 자원 확장)**: `POST /api/ai/traffic-forecast` (XGBoost / LightGBM / Holt-Winters → HPA/KEDA)
- **AI-02 (네트워크·영상 품질 예측)**: `POST /api/ai/qoe-risk` (Logistic Regression / XGBoost / LightGBM → Network Lab / ABR / Traffic Controller)
- **AI-03 (지능형 보안 및 장애 대응)**: `POST /api/ai/incident-analysis` (AWS Bedrock / K8sGPT → Slack Approval / Runbook / Argo CD / Ansible)

---

## 11. 멀티클라우드 배포 & 단계별 로드맵
- 동일 컨테이너 이미지가 AWS Primary / GCP Standby 어디서나 환경변수만으로 동작 (`/healthz`, `/readyz`, `/metrics`, `/api/version`, `/api/service-info`)
- **Phase 1 (완료)**: 저장소 분석, 프로젝트 초기화, `14FLIX` 브랜드 설정, 최신 넷플릭스형 PC/모바일 UI, 호버 프리뷰, TMDB 최신작·예고편 연동, 다중 장르·배지 분포 고도화
- **Phase 2 (완료)**: 실제 HLS VOD 재생(`hls.js` + Safari Native), ABR, 풀 플레이어 컨트롤, 19개 실측 QoE 수집 및 JSON/CSV 내보내기, `/lab` 관리자 대시보드, GitHub + Vercel 외부 공유 배포
- **Phase 3 (다음 단계)**: Node.js/Express + MariaDB/MySQL 백엔드 API, JWT 인증, DB 연동 찜하기/이어보기/QoE 적재, Prometheus `/metrics`
- **Phase 4**: OBS + MediaMTX(SRT Relay) + FFmpeg 라이브 송출 및 재생, 복구 시간(RTO/RPO) 계측
- **Phase 5**: Docker Compose, Kubernetes(EKS/GKE) Manifest, KT Cloud NOC(Prometheus/Grafana/Loki), k6 & Playwright 자동화 테스트
- **Phase 6**: AWS/GCP 멀티클라우드 DR(5단계 Fencing/Failover/Failback), HLS 동기화 검증, AI-01~03 연동, 온프레미스 `tc/netem` Virtual Cell 네트워크 실험
