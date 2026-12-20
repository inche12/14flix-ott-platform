import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/useAuthStore';

export const ProfilesPage: React.FC = () => {
  const { profiles, activeProfile, selectProfile } = useAuthStore();
  const navigate = useNavigate();

  return (
    <div className="min-h-[82vh] flex flex-col items-center justify-center px-4 pt-20">
      <h1 className="text-2xl sm:text-4xl font-bold text-white mb-10 text-center">
        시청할 프로필을 선택하세요
      </h1>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-3xl w-full">
        {profiles.map((profile) => {
          const isActive = profile.id === activeProfile.id;
          return (
            <button
              key={profile.id}
              type="button"
              onClick={() => {
                selectProfile(profile.id);
                navigate('/');
              }}
              className="group flex flex-col items-center gap-3 focus:outline-none"
            >
              <div
                className={`w-28 h-28 sm:w-32 sm:h-32 rounded-lg flex items-center justify-center text-4xl font-black text-white shadow-lg transition-transform duration-200 group-hover:scale-105 ${
                  isActive ? 'ring-4 ring-white' : 'ring-1 ring-white/20'
                }`}
                style={{ backgroundColor: profile.avatarColor }}
              >
                {profile.name.slice(0, 1)}
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-zinc-200 group-hover:text-white">
                  {profile.name}
                </p>
                <span className="text-[11px] uppercase tracking-wider text-zinc-500">
                  {profile.role}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
