import { Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Article } from './pages/Article';
import { Regulasi } from './pages/Regulasi';
import { ArticleDetail } from './pages/ArticleDetail';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="articles" element={<Article />} />
        <Route path="articles/:slug" element={<ArticleDetail />} />
        <Route path="about" element={<About />} />
        <Route path="regulasi" element={<Regulasi />} />
        <Route path="*" element={<p>Halaman tidak ditemukan.</p>} />
      </Route>
    </Routes>
  );
}