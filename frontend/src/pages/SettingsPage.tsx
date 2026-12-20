import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Palette, Cloud, RotateCcw, Download, Film, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useBrandStore } from '../stores/useBrandStore';
import { useQoeStore } from '../stores/useQoeStore';
import { useCatalogStore } from '../stores/useCatalogStore';
import { CLOUD_PROFILES } from '../config/runtimeEnv';
import { ServingCloud } from '../types/qoe';

export const SettingsPage: React.FC = () => {
  const { brand, updateBrand, resetBrand } = useBrandStore();
  const { servingCloud, switchServingCloud } = useQoeStore();
  const {
    tmdbKey,
    tmdbStatus,
    tmdbError,
    tmdbLoadedCount,
    connectTmdb,
    disconnectTmdb,
  } = useCatalogStore();

  const [tmdbInput, setTmdbInput] = useState(tmdbKey);
  const [brandName, setBrandName] = useState(brand.brandName);
  const [shortName, setShortName] = useState(brand.shortName);
  const [primaryColor, setPrimaryColor] = useState(brand.primaryColor);
  const [backgroundColor, setBackgroundColor] = useState(brand.backgroundColor);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleTmdbConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    await connectTmdb(tmdbInput);
  };

  const handleSaveBrand = (e: React.FormEvent) => {
    e.preventDefault();
    updateBrand({
      brandName: brandName.trim() || '14FLIX',
      shortName: shortName.trim() || '14F',
      primaryColor,
      backgroundColor,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleDownloadBrandJson = () => {
    const blob = new Blob([JSON.stringify(brand, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'brand.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 pt-24 pb-12 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">설정 · TMDB · 브랜드 & 클라우드</h1>
        <p className="text-sm text-zinc-400 mt-1">
          TMDB 공식 최신 영화/애니메이션 배너 연동, 브랜드 테마, 멀티클라우드 서빙 환경을 관리합니다.
        </p>
      </div>

      {/* TMDB API Integration */}
      <form
        onSubmit={handleTmdbConnect}
        className="rounded-xl bg-[#1a1a1a] border border-white/15 p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-white">
            <Film className="w-5 h-5 text-amber-400" />
            <span>TMDB API 연동 (실제 최신 영화·시리즈·애니 공식 배너)</span>
          </div>
          {tmdbStatus === 'connected' && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              연동됨 ({tmdbLoadedCount}편)
            </span>
          )}
        </div>

        <p className="text-xs text-zinc-400 leading-relaxed">
          TMDB(themoviedb.org) 무료 계정 → 설정 → API에서 발급받은 <strong>API 키(v3)</strong> 또는{' '}
          <strong>API 읽기 액세스 토큰(v4)</strong>을 입력하면 최신 개봉 영화, 주간 TOP 10, 인기 애니메이션, 한국 시리즈의 실제 고화질 배너와 포스터를 즉시 불러옵니다. (키는 브라우저 로컬에만 저장되며 Git에 커밋되지 않습니다.)
        </p>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="password"
            value={tmdbInput}
            onChange={(e) => setTmdbInput(e.target.value)}
            placeholder="TMDB API Key (v3) 또는 Read Access Token (eyJ...)"
            className="flex-1 px-3.5 py-2.5 rounded bg-zinc-900 border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-white/40"
          />
          <button
            type="submit"
            disabled={tmdbStatus === 'loading'}
            className="px-5 py-2.5 rounded font-bold text-xs text-white transition hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            {tmdbStatus === 'loading' ? '불러오는 중...' : '연결 및 최신작 불러오기'}
          </button>
          {tmdbStatus === 'connected' && (
            <button
              type="button"
              onClick={() => {
                disconnectTmdb();
                setTmdbInput('');
              }}
              className="px-4 py-2.5 rounded bg-white/10 hover:bg-white/20 text-xs text-zinc-300"
            >
              연동 해제
            </button>
          )}
        </div>

        {tmdbError && (
          <div className="flex items-center gap-2 text-xs text-red-400 bg-red-950/40 border border-red-500/30 rounded p-3">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{tmdbError}</span>
          </div>
        )}

        {tmdbStatus === 'connected' && (
          <div className="pt-1">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:underline"
            >
              홈 화면에서 최신 영화·애니 배너 바로 확인하기 →
            </Link>
          </div>
        )}
      </form>

      {/* Brand Customizer */}
      <form
        onSubmit={handleSaveBrand}
        className="rounded-xl bg-[#1a1a1a] border border-white/10 p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-white">
            <Palette className="w-5 h-5" style={{ color: 'var(--brand-primary)' }} />
            <span>브랜드 커스터마이징 (`/public/brand.json`)</span>
          </div>
          <button
            type="button"
            onClick={handleDownloadBrandJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs text-zinc-200"
          >
            <Download className="w-3.5 h-3.5" />
            brand.json 내보내기
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">서비스 이름 (brandName)</label>
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="w-full px-3 py-2 rounded bg-zinc-900 border border-white/15 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">약칭 (shortName)</label>
            <input
              type="text"
              value={shortName}
              onChange={(e) => setShortName(e.target.value)}
              className="w-full px-3 py-2 rounded bg-zinc-900 border border-white/15 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">강조색 (primaryColor)</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-10 h-9 rounded bg-transparent cursor-pointer"
              />
              <input
                type="text"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="flex-1 px-3 py-2 rounded bg-zinc-900 border border-white/15 text-xs font-mono text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">배경색 (backgroundColor)</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
                className="w-10 h-9 rounded bg-transparent cursor-pointer"
              />
              <input
                type="text"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
                className="flex-1 px-3 py-2 rounded bg-zinc-900 border border-white/15 text-xs font-mono text-white"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            className="px-5 py-2 rounded text-sm font-bold text-white transition hover:opacity-90"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            실시간 적용
          </button>
          <button
            type="button"
            onClick={() => {
              resetBrand();
              setBrandName('14FLIX');
              setShortName('14F');
              setPrimaryColor('#E50914');
              setBackgroundColor('#141414');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-white/10 hover:bg-white/20 text-xs font-semibold text-zinc-200"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            기본값(14FLIX) 초기화
          </button>
          {savedNotice && <span className="text-xs text-emerald-400">테마가 즉시 반영되었습니다.</span>}
        </div>
      </form>

      {/* Multi-Cloud Origin Switcher */}
      <div className="rounded-xl bg-[#1a1a1a] border border-white/10 p-6 space-y-4">
        <div className="flex items-center gap-2 font-bold text-white">
          <Cloud className="w-5 h-5 text-sky-400" />
          <span>멀티클라우드 서빙 환경 선택</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(Object.keys(CLOUD_PROFILES) as ServingCloud[]).map((key) => {
            const info = CLOUD_PROFILES[key];
            const active = servingCloud === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => switchServingCloud(key)}
                className={`p-4 rounded-lg border text-left transition ${
                  active
                    ? 'bg-white/15 border-white text-white'
                    : 'bg-black/30 border-white/10 text-zinc-300 hover:border-white/30'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: info.badgeColor }}
                  />
                  {info.label}
                </div>
                <p className="text-[11px] text-zinc-400 mt-1">{info.region}</p>
                <p className="text-[11px] text-zinc-400 mt-1">{info.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
