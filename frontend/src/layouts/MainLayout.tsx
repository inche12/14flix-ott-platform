import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Home,
  Radio,
  User,
  FlaskConical,
  Settings,
  LogOut,
  Cloud,
  Bell,
} from 'lucide-react';
import { useBrandStore } from '../stores/useBrandStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useQoeStore } from '../stores/useQoeStore';
import { CLOUD_PROFILES } from '../config/runtimeEnv';
import { BrandLogo } from '../components/BrandLogo';

export const MainLayout: React.FC = () => {
  const { brand } = useBrandStore();
  const { user, activeProfile, logout } = useAuthStore();
  const { servingCloud } = useQoeStore();
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cloudInfo = CLOUD_PROFILES[servingCloud];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--brand-bg)] text-white pb-16 md:pb-0">
      {/* Top Fixed Navigation (2026 Netflix Pill-Tab Style) */}
      <header
        className={`fixed top-0 inset-x-0 z-40 safe-pt transition-colors duration-300 ${
          scrolled || location.pathname !== '/'
            ? 'bg-[#141414]/95 backdrop-blur-md border-b border-white/10'
            : 'bg-gradient-to-b from-black/90 via-black/45 to-transparent'
        }`}
      >
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand Logo + Pill Menu */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center shrink-0">
              <BrandLogo className="h-7 sm:h-8" />
            </Link>

            <nav className="hidden md:flex items-center gap-1.5 text-sm">
              {brand.navigationItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `px-4 py-1.5 rounded-full transition font-medium ${
                      isActive
                        ? 'bg-white/20 text-white font-semibold'
                        : 'text-zinc-300 hover:text-white hover:bg-white/10'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Right: Cloud Badge, Search, Notification, Lab, Settings, Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              to="/settings"
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/15 text-[11px] font-medium text-zinc-200 transition"
              title="현재 서빙 클라우드 환경"
            >
              <Cloud className="w-3.5 h-3.5" style={{ color: cloudInfo.badgeColor }} />
              <span>{cloudInfo.label}</span>
            </Link>

            <Link
              to="/search"
              className="p-2 rounded-full hover:bg-white/10 text-zinc-200 hover:text-white transition"
              aria-label="검색"
            >
              <Search className="w-5 h-5" />
            </Link>

            <Link
              to="/live"
              className="hidden sm:inline-flex p-2 rounded-full hover:bg-white/10 text-zinc-200 hover:text-white transition relative"
              title="실시간 방송 알림"
            >
              <Bell className="w-5 h-5" />
              <span className="w-2 h-2 rounded-full bg-[#E50914] absolute top-1.5 right-1.5" />
            </Link>

            {brand.featureFlags.enableLabMode && (
              <Link
                to="/lab"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-emerald-300 transition"
                title="관리자 QoE & 네트워크 실험실"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Lab</span>
              </Link>
            )}

            <Link
              to="/settings"
              className="p-2 rounded-full hover:bg-white/10 text-zinc-300 hover:text-white transition"
              aria-label="설정"
            >
              <Settings className="w-4 h-4" />
            </Link>

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/profiles"
                  className="w-8 h-8 rounded-md flex items-center justify-center text-xs font-bold text-white shadow"
                  style={{ backgroundColor: activeProfile.avatarColor }}
                  title={`${activeProfile.name} (${user.role})`}
                >
                  {activeProfile.name.slice(0, 1)}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                  className="hidden sm:inline-flex p-1.5 rounded hover:bg-white/10 text-zinc-400 hover:text-white transition"
                  title="로그아웃"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-3.5 py-1.5 rounded-full text-xs font-bold text-white transition hover:opacity-90"
                style={{ backgroundColor: 'var(--brand-primary)' }}
              >
                로그인
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-14 py-8 px-4 sm:px-6 lg:px-10 text-xs text-zinc-400 max-w-[1600px] w-full mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p>{brand.copyrightText}</p>
          <div className="flex items-center gap-4">
            <Link to="/settings" className="hover:text-white transition">
              TMDB · 브랜드 · 클라우드 설정
            </Link>
            <Link to="/lab" className="hover:text-white transition">
              관리자 실험실
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation (360px ~ 767px, iOS Safe Area) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#141414]/95 backdrop-blur-md border-t border-white/10 safe-pb">
        <div className="grid grid-cols-4 h-14">
          {[
            { to: '/', label: '홈', icon: Home },
            { to: '/search', label: '검색', icon: Search },
            { to: '/live', label: 'LIVE', icon: Radio },
            { to: '/my-list', label: 'MY', icon: User },
          ].map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition ${
                  isActive ? 'text-white' : 'text-zinc-400'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
};
