import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar/Navbar';
import { Footer } from './components/Footer/Footer';
import { LoadingState } from './components/LoadingState/LoadingState';
import { ProjectsProvider } from './context/ProjectsContext';
import { WinterEffectProvider } from './components/Winter/WinterEffectProvider';
import { MusicPlayer } from './components/Music/MusicPlayer';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

const ProjectDetailPage = lazy(() =>
  import('./pages/ProjectDetailPage').then((mod) => ({
    default: mod.ProjectDetailPage,
  }))
);

function DetailRouteFallback() {
  return (
    <div className="container" style={{ paddingBlock: '3rem' }}>
      <LoadingState variant="initial" count={3} />
    </div>
  );
}

function DetailLayout() {
  return (
    <>
      <main id="main-content" className="app-main">
        <Suspense fallback={<DetailRouteFallback />}>
          <ProjectDetailPage />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <WinterEffectProvider>
        <ProjectsProvider>
          <div className="site-grid" aria-hidden="true">
            <div className="site-grid__layer" />
          </div>

          <div className="app-shell">
            <a href="#main-content" className="skip-link">
              Skip to main content
            </a>

            <Navbar />

            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/projects/:owner/:repo" element={<DetailLayout />} />
              <Route
                path="*"
                element={
                  <>
                    <NotFoundPage />
                    <Footer />
                  </>
                }
              />
            </Routes>

            <MusicPlayer />
          </div>
        </ProjectsProvider>
      </WinterEffectProvider>
    </BrowserRouter>
  );
}

export default App;
