import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useBrandStore } from './stores/useBrandStore';
import { useCatalogStore } from './stores/useCatalogStore';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { ProfilesPage } from './pages/ProfilesPage';
import { CatalogPage } from './pages/CatalogPage';
import { LivePage } from './pages/LivePage';
import { SearchPage } from './pages/SearchPage';
import { MyListPage } from './pages/MyListPage';
import { WatchPage } from './pages/WatchPage';
import { SettingsPage } from './pages/SettingsPage';
import { LabPage } from './pages/LabPage';

export const App: React.FC = () => {
  const loadBrand = useBrandStore((s) => s.loadBrand);
  const initCatalog = useCatalogStore((s) => s.initCatalog);

  useEffect(() => {
    loadBrand();
    initCatalog();
  }, [loadBrand, initCatalog]);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/profiles" element={<ProfilesPage />} />
          <Route path="/movies" element={<CatalogPage type="movie" title="영화" />} />
          <Route path="/series" element={<CatalogPage type="series" title="시리즈" />} />
          <Route path="/live" element={<LivePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/my-list" element={<MyListPage />} />
          <Route path="/watch/:id" element={<WatchPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/lab" element={<LabPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
