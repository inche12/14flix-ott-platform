import { create } from 'zustand';

export type UserRole = 'admin' | 'viewer';

export interface UserProfile {
  id: string;
  name: string;
  avatarColor: string;
  role: UserRole;
}

export interface AuthUser {
  email: string;
  name: string;
  role: UserRole;
}

const DEFAULT_PROFILES: UserProfile[] = [
  { id: 'p-admin', name: 'Infra Architect (Admin)', avatarColor: '#E50914', role: 'admin' },
  { id: 'p-viewer', name: '시청자 A', avatarColor: '#2563EB', role: 'viewer' },
  { id: 'p-lab', name: 'QoE 테스터', avatarColor: '#10B981', role: 'admin' },
  { id: 'p-kids', name: '게스트', avatarColor: '#F59E0B', role: 'viewer' },
];

const AUTH_STORAGE_KEY = 'ilsa_auth_v1';

interface AuthState {
  user: AuthUser | null;
  profiles: UserProfile[];
  activeProfile: UserProfile;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  loginAsDemo: (role: UserRole) => void;
  logout: () => void;
  selectProfile: (profileId: string) => void;
}

function loadInitialUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: loadInitialUser(),
  profiles: DEFAULT_PROFILES,
  activeProfile: DEFAULT_PROFILES[0],

  login: (email, password) => {
    const normalized = email.trim().toLowerCase();
    if (!normalized || !password) {
      return { ok: false, error: '이메일과 비밀번호를 입력해 주세요.' };
    }
    // Local MVP mock auth — replaced by JWT/OIDC backend in Phase 3
    if (normalized === 'admin@ilsaplay.local' && password === 'admin1234') {
      const user: AuthUser = { email: normalized, name: '관리자 (Admin)', role: 'admin' };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      set({ user, activeProfile: DEFAULT_PROFILES[0] });
      return { ok: true };
    }
    if (normalized === 'viewer@ilsaplay.local' && password === 'viewer1234') {
      const user: AuthUser = { email: normalized, name: '일반 시청자', role: 'viewer' };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      set({ user, activeProfile: DEFAULT_PROFILES[1] });
      return { ok: true };
    }
    return {
      ok: false,
      error: '테스트 계정(admin@ilsaplay.local / admin1234) 또는 아래 원클릭 데모 로그인을 사용해 주세요.',
    };
  },

  loginAsDemo: (role) => {
    const user: AuthUser =
      role === 'admin'
        ? { email: 'admin@ilsaplay.local', name: '관리자 (Admin)', role: 'admin' }
        : { email: 'viewer@ilsaplay.local', name: '일반 시청자', role: 'viewer' };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    set({
      user,
      activeProfile: role === 'admin' ? DEFAULT_PROFILES[0] : DEFAULT_PROFILES[1],
    });
  },

  logout: () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    set({ user: null });
  },

  selectProfile: (profileId) => {
    const found = get().profiles.find((p) => p.id === profileId);
    if (found) {
      set({ activeProfile: found });
    }
  },
}));
