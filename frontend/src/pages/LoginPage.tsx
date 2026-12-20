import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, UserCheck } from 'lucide-react';
import { useAuthStore } from '../stores/useAuthStore';
import { useBrandStore } from '../stores/useBrandStore';

export const LoginPage: React.FC = () => {
  const { brand } = useBrandStore();
  const { login, loginAsDemo } = useAuthStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@ilsaplay.local');
  const [password, setPassword] = useState('admin1234');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(email, password);
    if (res.ok) {
      navigate('/profiles');
    } else {
      setError(res.error || '로그인에 실패했습니다.');
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 pt-20">
      <div className="w-full max-w-md bg-[#181818] border border-white/10 rounded-xl p-7 sm:p-9 shadow-2xl space-y-6">
        <div>
          <span
            className="text-2xl font-black tracking-tight"
            style={{ color: 'var(--brand-primary)' }}
          >
            {brand.brandName}
          </span>
          <h1 className="text-xl font-bold text-white mt-2">로그인</h1>
          <p className="text-xs text-zinc-400 mt-1">
            로컬 Phase 1~2 MVP 인증 화면입니다. (Phase 3에서 JWT/OIDC 백엔드 연동)
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">이메일</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded bg-zinc-900 border border-white/15 text-sm text-white focus:outline-none focus:border-white/40"
              required
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">비밀번호</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded bg-zinc-900 border border-white/15 text-sm text-white focus:outline-none focus:border-white/40"
              required
            />
          </div>

          {error && (
            <p className="text-xs text-red-400 bg-red-950/50 border border-red-500/30 rounded p-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded font-bold text-sm text-white transition hover:opacity-90"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            로그인
          </button>
        </form>

        <div className="border-t border-white/10 pt-5 space-y-2.5">
          <p className="text-xs text-zinc-400">빠른 데모 로그인</p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                loginAsDemo('admin');
                navigate('/lab');
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-xs font-semibold text-emerald-300 transition"
            >
              <ShieldCheck className="w-4 h-4" />
              관리자 (/lab)
            </button>
            <button
              type="button"
              onClick={() => {
                loginAsDemo('viewer');
                navigate('/');
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-white/10 hover:bg-white/20 text-xs font-semibold text-zinc-200 transition"
            >
              <UserCheck className="w-4 h-4" />
              일반 시청자
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
