# Third-Party Notices & Open-Source Governance

본 프로젝트는 교육용 독립 브랜드(`ILSA PLAY`)로 제작되었으며, 실제 Netflix 로고·상표·저작권 콘텐츠를 사용하지 않습니다.
라이선스가 불명확한 외부 클론 저장소의 소스코드는 복제하지 않고, UI/UX 구조만 참고하여 모든 코드를 독립적으로 작성했습니다.

## 1. 핵심 오픈소스 라이브러리 및 도구

| 프로젝트 | 저장소 | 라이선스 | 용도 |
|---|---|---|---|
| hls.js | `video-dev/hls.js` | Apache-2.0 | 브라우저 HLS 재생, ABR 제어, QoE 이벤트 계측 |
| React / React DOM | `facebook/react` | MIT | 프론트엔드 UI 라이브러리 |
| Vite | `vitejs/vite` | MIT | 프론트엔드 빌드 도구 |
| Tailwind CSS | `tailwindlabs/tailwindcss` | MIT | 유틸리티 CSS 프레임워크 |
| React Router | `remix-run/react-router` | MIT | SPA 라우팅 |
| Zustand | `pmndrs/zustand` | MIT | 경량 상태 관리 |
| Lucide React | `lucide-icons/lucide` | ISC | UI 및 플레이어 아이콘 |
| Embla Carousel | `davidjerleke/embla-carousel` | MIT | PC/모바일 터치 가로 캐러셀 |
| Recharts | `recharts/recharts` | MIT | `/lab` 관리자 QoE 실시간 차트 |
| MediaMTX | `bluenviron/mediamtx` | MIT | RTMP/SRT 수신, HLS 라이브 중계, Prometheus 메트릭 |
| FFmpeg | `FFmpeg/FFmpeg` | LGPL-2.1+ / GPL-2.0+ | 다중 화질 HLS 인코딩 및 패키징 |
| OBS Studio | `obsproject/obs-studio` | GPL-2.0 | 온프레미스 실시간 방송 송출 |
| Grafana k6 | `grafana/k6` | AGPL-3.0 | 부하 테스트 (Phase 5) |
| Microsoft Playwright | `microsoft/playwright` | Apache-2.0 | PC/모바일 E2E 테스트 (Phase 5) |

## 2. UI/UX 참고 저장소 검토 내역

| 저장소 | 라이선스 확인 결과 | 활용 원칙 |
|---|---|---|
| `code-with-antonio/nextjs-netflix-clone` | MIT | 레이아웃 패턴 참고, 독립 재작성 |
| `jason-liu22/netflix-clone-react-typescript` | 명시적 LICENSE 미확인 | 코드 복제 금지, 탐색 UX 개념만 참고 |
| `CharlesXstorm/conflix` | 라이선스 세부 확인 필요 | 코드 복제 금지, 반응형 구조 참고 |
| `poly-30/netflix-clone` | 명시적 LICENSE 미확인 | 코드 복제 금지, UI 구성 참고 |

## 3. 테스트 미디어 출처

Phase 2 HLS VOD 및 ABR 검증을 위해 재배포 허용 오픈 무비(Blender Foundation, CC-BY 3.0) 기반의 공개 HLS 테스트 스트림 및 로컬 FFmpeg 생성 스트림(`streaming/ffmpeg/encode_hls_abr.sh`)을 사용합니다.
