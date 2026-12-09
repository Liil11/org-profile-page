import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout';
import { Home } from './pages/Home';

const About = lazy(() =>
  import('./pages/About').then((m) => ({ default: m.About }))
);
const Article = lazy(() =>
  import('./pages/Article').then((m) => ({ default: m.Article }))
);
const Regulasi = lazy(() =>
  import('./pages/Regulasi').then((m) => ({ default: m.Regulasi }))
);
const Layanan = lazy(() =>
  import('./pages/Layanan').then((m) => ({ default: m.Layanan }))
);
const ArticleDetail = lazy(() =>
  import('./pages/ArticleDetail').then((m) => ({ default: m.ArticleDetail }))
);

function RouteFallback() {
  return (
    <div className="container" style={{ paddingTop: '60px' }}>
      <p style={{ color: 'var(--text-muted)' }}>Memuat halaman...</p>
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="articles" element={<Article />} />
          <Route path="articles/:slug" element={<ArticleDetail />} />
          <Route path="about" element={<About />} />
          <Route path="regulasi" element={<Regulasi />} />
          <Route path="layanan" element={<Layanan />} />
          <Route path="*" element={<p>Halaman tidak ditemukan.</p>} />
        </Route>
      </Routes>
    </Suspense>
  );
}
