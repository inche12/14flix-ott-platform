import React, { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  RotateCcw,
  RotateCw,
  Settings,
  Subtitles,
  Activity,
  RefreshCw,
  Radio,
  AlertTriangle,
} from 'lucide-react';
import { ContentItem } from '../types/content';
import { QoeSessionCollector } from '../telemetry/qoeCollector';
import { useQoeStore } from '../stores/useQoeStore';
import { useUserStore } from '../stores/useUserStore';
import { QoeTelemetryRecord } from '../types/qoe';

interface QualityLevel {
  index: number;
  height: number;
  bitrate: number;
  label: string;
}

interface HlsPlayerProps {
  content: ContentItem;
  overrideStreamUrl?: string;
}

const MAX_RETRIES = 3;

export const HlsPlayer: React.FC<HlsPlayerProps> = ({ content, overrideStreamUrl }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const collectorRef = useRef<QoeSessionCollector | null>(null);
  const retryCountRef = useRef(0);
  const hideTimerRef = useRef<number | null>(null);

  const { experimentId, servingCloud, servingRegion, pushRecord } = useQoeStore();
  const { getProgress, saveProgress } = useUserStore();

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(content.durationSec || 0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showQoeHud, setShowQoeHud] = useState(true);
  const [captionsEnabled, setCaptionsEnabled] = useState(false);
  const [levels, setLevels] = useState<QualityLevel[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<number>(-1); // -1 = Auto ABR
  const [activeLevelLabel, setActiveLevelLabel] = useState<string>('Auto');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [latestQoe, setLatestQoe] = useState<QoeTelemetryRecord | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const streamUrl = overrideStreamUrl?.trim() || content.hlsUrl;

  const scheduleHideControls = useCallback(() => {
    setShowControls(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) {
        setShowControls(false);
        setShowSettings(false);
      }
    }, 3200);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (content.isLive && content.liveStatus === 'ENDED') {
      setIsBuffering(false);
      setErrorMessage('방송이 종료되었습니다. 송출이 재개되면 재연결 버튼을 눌러 주세요.');
      return;
    }

    setErrorMessage(null);
    setIsBuffering(true);
    retryCountRef.current = 0;

    const collector = new QoeSessionCollector(content.id);
    collectorRef.current = collector;

    const saved = !content.isLive ? getProgress(content.id) : undefined;
    const resumeAt =
      saved && saved.positionSec > 5 && saved.positionSec < saved.durationSec - 10
        ? saved.positionSec
        : 0;

    let hls: Hls | null = null;

    if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: Boolean(content.isLive),
        backBufferLength: 30,
        maxBufferLength: 30,
      });
      hlsRef.current = hls;

      hls.loadSource(streamUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (_event, data) => {
        const parsedLevels: QualityLevel[] = data.levels.map((lvl, idx) => ({
          index: idx,
          height: lvl.height || 0,
          bitrate: lvl.bitrate || 0,
          label: lvl.height ? `${lvl.height}p` : `${Math.round(lvl.bitrate / 1000)}k`,
        }));
        setLevels(parsedLevels);
        if (resumeAt > 0) {
          video.currentTime = resumeAt;
        }
        video.play().catch(() => {
          // Autoplay may be blocked until user interaction
          setIsBuffering(false);
        });
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (_event, data) => {
        const lvl = hls?.levels[data.level];
        if (lvl) {
          collector.onLevelSwitched(data.level, lvl.bitrate);
          setActiveLevelLabel(
            lvl.height ? `${lvl.height}p` : `${Math.round(lvl.bitrate / 1000)}k`
          );
        }
      });

      hls.on(Hls.Events.FRAG_LOADED, (_event, data) => {
        collector.onFragLoaded(hls, data.frag.stats);
      });

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal) return;
        collector.onError();

        if (retryCountRef.current < MAX_RETRIES) {
          retryCountRef.current += 1;
          const backoffMs = retryCountRef.current * 1000;
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            window.setTimeout(() => hls?.startLoad(), backoffMs);
            return;
          }
          if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            hls?.recoverMediaError();
            return;
          }
        }

        setIsBuffering(false);
        setErrorMessage(
          `스트림을 불러오지 못했습니다 (${data.details}). 로컬 Nginx/MediaMTX 실행 상태를 확인하거나 상단에서 테스트 HLS(.m3u8) URL을 입력해 주세요.`
        );
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Safari Native HLS fallback
      video.src = streamUrl;
      video.addEventListener(
        'loadedmetadata',
        () => {
          if (resumeAt > 0) video.currentTime = resumeAt;
          video.play().catch(() => setIsBuffering(false));
        },
        { once: true }
      );
      setActiveLevelLabel('Native HLS');
    } else {
      setIsBuffering(false);
      setErrorMessage('이 브라우저는 HLS 재생을 지원하지 않습니다.');
    }

    const onPlay = () => {
      setIsPlaying(true);
      setIsBuffering(false);
      collector.onPlaying();
    };
    const onPause = () => {
      setIsPlaying(false);
      collector.onPause();
    };
    const onWaiting = () => {
      setIsBuffering(true);
      collector.onWaiting();
    };
    const onPlaying = () => {
      setIsBuffering(false);
      setIsPlaying(true);
      collector.onPlaying();
    };
    const onEnded = () => {
      setIsPlaying(false);
      collector.onEnded();
    };
    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      if (Number.isFinite(video.duration) && video.duration > 0) {
        setDuration(video.duration);
      }
    };
    const onVideoError = () => {
      collector.onError();
      setIsBuffering(false);
      setErrorMessage('영상 재생 중 오류가 발생했습니다. 재시도 버튼을 눌러 주세요.');
    };

    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('waiting', onWaiting);
    video.addEventListener('playing', onPlaying);
    video.addEventListener('ended', onEnded);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('error', onVideoError);

    // Emit QoE snapshot every 2 seconds & persist continue-watching progress
    const qoeTimer = window.setInterval(() => {
      if (!videoRef.current || !collectorRef.current) return;
      const snap = collectorRef.current.snapshot(
        videoRef.current,
        experimentId,
        servingCloud,
        servingRegion
      );
      setLatestQoe(snap);
      pushRecord(snap);

      if (!content.isLive && videoRef.current.currentTime > 3 && videoRef.current.duration > 0) {
        saveProgress(content.id, videoRef.current.currentTime, videoRef.current.duration);
      }
    }, 2000);

    return () => {
      window.clearInterval(qoeTimer);
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('waiting', onWaiting);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('ended', onEnded);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('error', onVideoError);
      if (hls) {
        hls.destroy();
        hlsRef.current = null;
      }
    };
  }, [
    content.id,
    content.isLive,
    content.liveStatus,
    streamUrl,
    experimentId,
    servingCloud,
    servingRegion,
    reloadNonce,
    getProgress,
    saveProgress,
    pushRecord,
  ]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
    scheduleHideControls();
  };

  const seekBy = (deltaSec: number) => {
    const video = videoRef.current;
    if (!video || content.isLive) return;
    video.currentTime = Math.max(0, Math.min(video.duration || duration, video.currentTime + deltaSec));
    scheduleHideControls();
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const val = Number(e.target.value);
    video.currentTime = val;
    setCurrentTime(val);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    const val = Number(e.target.value);
    setVolume(val);
    setIsMuted(val === 0);
    if (video) {
      video.volume = val;
      video.muted = val === 0;
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleQualitySelect = (levelIdx: number) => {
    setSelectedLevel(levelIdx);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = levelIdx;
    }
    if (levelIdx === -1) {
      setActiveLevelLabel('Auto');
    } else {
      const found = levels.find((l) => l.index === levelIdx);
      if (found) setActiveLevelLabel(found.label);
    }
    setShowSettings(false);
  };

  const handleRateSelect = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const formatTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={scheduleHideControls}
      onTouchStart={scheduleHideControls}
      className="relative w-full aspect-video max-h-[82vh] bg-black rounded-lg overflow-hidden select-none group border border-white/10"
    >
      <video
        ref={videoRef}
        playsInline
        onClick={togglePlay}
        className="w-full h-full object-contain bg-black cursor-pointer"
      />

      {/* Simulated subtitle track indicator when toggled */}
      {captionsEnabled && isPlaying && !errorMessage && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-black/75 px-4 py-1.5 rounded text-xs sm:text-sm text-white/95 pointer-events-none text-center max-w-[85%]">
          [자막 활성화됨 · {content.title} — WebVTT 트랙 연동 준비]
        </div>
      )}

      {/* Real-time Mini QoE HUD */}
      {showQoeHud && (
        <div className="absolute top-3 right-3 z-20 bg-black/75 backdrop-blur-md border border-white/15 rounded-md px-3 py-2 text-[11px] font-mono text-zinc-200 space-y-0.5 pointer-events-none">
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <Activity className="w-3.5 h-3.5" />
            <span>QoE LIVE · {servingCloud}</span>
          </div>
          <div>
            화질: <span className="text-white">{activeLevelLabel}</span>{' '}
            ({latestQoe?.current_bitrate_kbps ?? 0} kbps)
          </div>
          <div>
            처리량: <span className="text-sky-300">{latestQoe?.estimated_throughput_kbps ?? 0} kbps</span>
          </div>
          <div>
            버퍼: <span className="text-amber-300">{latestQoe?.buffer_length_sec ?? 0}s</span> ·
            리버퍼: {latestQoe?.buffering_count ?? 0}회
          </div>
          <div>
            기동: {latestQoe?.startup_time_ms ?? '-'}ms · 드랍: {latestQoe?.dropped_frames ?? 0}
          </div>
        </div>
      )}

      {/* Buffering Spinner */}
      {isBuffering && !errorMessage && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/35 pointer-events-none z-10">
          <div className="w-12 h-12 rounded-full border-4 border-white/20 border-t-[var(--brand-primary)] animate-spin" />
        </div>
      )}

      {/* Error / Broadcast Ended Overlay */}
      {errorMessage && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/85 p-6 text-center z-20">
          <AlertTriangle className="w-10 h-10 text-amber-400 mb-3" />
          <p className="text-sm sm:text-base text-zinc-200 max-w-lg mb-4">{errorMessage}</p>
          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[var(--brand-primary)] hover:opacity-90 text-sm font-semibold text-white transition"
          >
            <RefreshCw className="w-4 h-4" />
            스트림 재연결 시도
          </button>
        </div>
      )}

      {/* Bottom Controls Overlay */}
      <div
        className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-3 sm:px-5 pt-10 pb-3 transition-opacity duration-200 ${
          showControls || !isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Seekbar */}
        {!content.isLive && (
          <div className="flex items-center gap-2 mb-2.5">
            <span className="text-[11px] font-mono text-zinc-300 w-10">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.5}
              value={currentTime}
              onChange={handleSeek}
              className="flex-1 h-1.5 accent-[var(--brand-primary)] cursor-pointer"
              aria-label="재생 위치"
            />
            <span className="text-[11px] font-mono text-zinc-400 w-10 text-right">
              {formatTime(duration)}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          {/* Left Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={togglePlay}
              className="p-1.5 rounded hover:bg-white/15 transition"
              aria-label={isPlaying ? '일시정지' : '재생'}
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-white" />}
            </button>

            {!content.isLive && (
              <>
                <button
                  type="button"
                  onClick={() => seekBy(-10)}
                  className="p-1.5 rounded hover:bg-white/15 transition"
                  aria-label="10초 뒤로"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => seekBy(10)}
                  className="p-1.5 rounded hover:bg-white/15 transition"
                  aria-label="10초 앞으로"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
              </>
            )}

            {content.isLive && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-600/90 text-[11px] font-bold tracking-wide">
                <Radio className="w-3 h-3 animate-pulse" />
                LIVE
              </span>
            )}

            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleMute}
                className="p-1.5 rounded hover:bg-white/15 transition"
                aria-label="음소거"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-20 h-1 accent-white cursor-pointer"
                aria-label="음량"
              />
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 relative">
            <button
              type="button"
              onClick={() => setShowQoeHud((v) => !v)}
              className={`p-1.5 rounded hover:bg-white/15 transition ${
                showQoeHud ? 'text-emerald-400' : 'text-zinc-300'
              }`}
              title="QoE 오버레이 토글"
            >
              <Activity className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setCaptionsEnabled((v) => !v)}
              className={`p-1.5 rounded hover:bg-white/15 transition ${
                captionsEnabled ? 'text-[var(--brand-primary)]' : 'text-zinc-300'
              }`}
              title="자막 토글"
            >
              <Subtitles className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowSettings((v) => !v)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-white/15 text-xs font-medium text-zinc-200 transition"
              title="화질 및 재생속도"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">{activeLevelLabel}</span>
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-1.5 rounded hover:bg-white/15 transition"
              aria-label="전체화면"
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>

            {/* Quality & Speed Popover */}
            {showSettings && (
              <div className="absolute right-0 bottom-11 w-56 bg-zinc-900/95 border border-white/15 rounded-lg p-3 shadow-2xl text-xs space-y-3 z-30">
                <div>
                  <div className="text-zinc-400 font-semibold mb-1.5">화질 (ABR)</div>
                  <div className="space-y-1 max-h-36 overflow-y-auto">
                    <button
                      type="button"
                      onClick={() => handleQualitySelect(-1)}
                      className={`w-full text-left px-2 py-1 rounded ${
                        selectedLevel === -1
                          ? 'bg-[var(--brand-primary)] text-white font-semibold'
                          : 'hover:bg-white/10 text-zinc-200'
                      }`}
                    >
                      자동 (ABR)
                    </button>
                    {levels.map((lvl) => (
                      <button
                        key={lvl.index}
                        type="button"
                        onClick={() => handleQualitySelect(lvl.index)}
                        className={`w-full text-left px-2 py-1 rounded flex justify-between ${
                          selectedLevel === lvl.index
                            ? 'bg-[var(--brand-primary)] text-white font-semibold'
                            : 'hover:bg-white/10 text-zinc-200'
                        }`}
                      >
                        <span>{lvl.label}</span>
                        <span className="text-[10px] opacity-75">
                          {Math.round(lvl.bitrate / 1000)}k
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {!content.isLive && (
                  <div className="border-t border-white/10 pt-2">
                    <div className="text-zinc-400 font-semibold mb-1.5">재생 속도</div>
                    <div className="flex flex-wrap gap-1">
                      {[0.5, 1, 1.25, 1.5, 2].map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => handleRateSelect(rate)}
                          className={`px-2 py-1 rounded ${
                            playbackRate === rate
                              ? 'bg-white text-black font-semibold'
                              : 'bg-white/10 text-zinc-200 hover:bg-white/20'
                          }`}
                        >
                          {rate}x
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
