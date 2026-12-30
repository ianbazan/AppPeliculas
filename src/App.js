import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import { CategoryPage, GenrePage, SearchPage } from './pages/ListPages';
import MovieDetail from './pages/MovieDetail';
import SavedPage from './pages/SavedPage';
import Login from './pages/Login';
import AuthCallback from './pages/AuthCallback';
import NotFound from './pages/NotFound';

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="explorar/:category" element={<CategoryPage />} />
        <Route path="genero/:id" element={<GenrePage />} />
        <Route path="buscar" element={<SearchPage />} />
        <Route path="pelicula/:id" element={<MovieDetail />} />
        <Route path="favoritas" element={<SavedPage key="favorite" kind="favorite" />} />
        <Route path="ver-despues" element={<SavedPage key="watchlist" kind="watchlist" />} />
        <Route path="login" element={<Login />} />
        <Route path="auth/callback" element={<AuthCallback />} />
        {/* Rutas de la versión anterior */}
        <Route path="register" element={<Navigate to="/login" replace />} />
        <Route path="favorites" element={<Navigate to="/favoritas" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
