# ILSA PLAY — Multi-Cloud OTT Platform (Phase 1 & 2 MVP)

KT Cloud TechUp 종합프로젝트용 **Netflix-Inspired Multi-Cloud OTT Platform**의 Phase 1 & Phase 2 실행 가능한 MVP입니다.

## 주요 구현 기능 (Phase 1 & Phase 2)

- **런타임 브랜드 커스터마이징 (`/public/brand.json`)**: 기본 브랜드명 `ILSA PLAY`, 강조색(`#E50914`), 배경색(`#141414`), 배너 등을 코드 수정 없이 런타임 JSON 및 `/settings` UI에서 실시간 변경 가능 (CSS Custom Properties 적용).
- **PC & 모바일 반응형 시네마틱 UI**:
  - PC(1920×1080, 1366×768): 상단 고정 투명→불투명 내비게이션, 대형 16:9 Hero Banner, Embla 기반 터치/드래그 캐러셀, TOP 10 대형 숫자 랭킹, 이어보기 진행률 바, 상세 정보 모달, Skeleton Loading.
  - 모바일(360px, 390px, 430px, 768px): 세로형 Hero Banner, 하단 고정 탭바(`홈 / 검색 / LIVE / MY`), iOS Safari Safe Area 대응, 터치 최적화 플레이어 컨트롤.
- **실제 HLS VOD & LIVE 재생 (`hls.js` + Safari Native HLS)**:
  - 유튜브 iframe 없이 실제 `.m3u8` Master Playlist 및 다중 화질(360p~1080p) ABR 스트림 재생.
  - 자동/수동 화질 전환, 재생속도(0.5x~2.0x), 음량/음소거, ±10초 탐색, 전체화면, 자막 토글, 이어보기 자동 저장, 오류 시 제한된 지수 백오프 재시도.
- **실시간 QoE 수집기 (`src/telemetry/qoeCollector.ts`)**:
  - `startup_time_ms`, `buffering_count`, `buffering_duration_ms`, `buffer_length_sec`, `current_bitrate_kbps`, `estimated_throughput_kbps`, `segment_download_time_ms`, `dropped_frames`, `quality_switch_count` 등 19개 항목 실측 수집.
  - 브라우저가 알 수 없는 RTT/패킷 손실/기지국 정보는 임의 생성하지 않으며, `experiment_id`로 온프레미스 `tc/netem` 로그와 연계 가능.
- **관리자 전용 실험 대시보드 (`/lab`)**:
  - 관리자 계정 로그인 시 접근 가능 (`admin@ilsaplay.local` / `admin1234`, 데모 로그인 버튼 제공).
  - Recharts 기반 실시간 비트레이트·처리량·버퍼 잔량 그래프, AWS Primary ↔ GCP Standby Origin 전환 테스트, Failover 복구 시간 계측, JSON/CSV 내보내기, AI-01/02/03 연동 상태 패널(미연동 시 명확히 `Not Connected` 표시).

## 빠른 시작 (로컬 실행)

### 1. 프론트엔드 개발 서버 실행
```bash
cd ott-platform/frontend
npm install
npm run dev
```
브라우저에서 `http://localhost:5173` 접속.

### 2. 프로덕션 빌드 검증
```bash
cd ott-platform/frontend
npm run build
npm run preview
```

### 3. 로컬 FFmpeg 다중 화질 HLS 샘플 생성 (선택)
```bash
bash streaming/ffmpeg/encode_hls_abr.sh input.mp4 streaming/sample-media/demo-vod
```

### 4. Docker Compose 실행 (Phase 5 사전 구성)
```bash
cp .env.example .env
docker compose up --build
```

## 테스트 계정 (로컬 MVP)
- **관리자 (`/lab` 접근 가능)**: `admin@ilsaplay.local` / `admin1234`
- **일반 시청자**: `viewer@ilsaplay.local` / `viewer1234`

## 문서 및 라이선스
- 보강된 전체 마스터 프롬프트: `../OTT_MASTER_PROMPT.md`
- 오픈소스 라이선스 및 테스트 미디어 출처: `THIRD_PARTY_NOTICES.md`
