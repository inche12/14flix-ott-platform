import React from 'react';

export const SkeletonRow: React.FC = () => {
  return (
    <div className="px-4 sm:px-6 lg:px-10 space-y-3 animate-pulse">
      <div className="h-5 w-44 rounded bg-white/10" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="aspect-video rounded-md bg-white/10" />
        ))}
      </div>
    </div>
  );
};
