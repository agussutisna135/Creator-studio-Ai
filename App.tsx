import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { Layout } from './components/Layout';
import { GeneratorWorkbench } from './components/tools/GeneratorWorkbench';
import { getToolBySlug } from './lib/tools';
import { AdminPage } from './pages/AdminPage';
import { AdvertisePage } from './pages/AdvertisePage';
import { DashboardPage } from './pages/DashboardPage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage } from './pages/InfoPages';
import { AiAssistantPage } from './pages/tools/AiAssistantPage';
import { AnalyticsPage } from './pages/tools/AnalyticsPage';
import { BrandKitPage } from './pages/tools/BrandKitPage';
import { ContentPlannerPage } from './pages/tools/ContentPlannerPage';
import { LibraryPage } from './pages/tools/LibraryPage';
import { SubtitleStudioPage } from './pages/tools/SubtitleStudioPage';
import { TeleprompterPage } from './pages/tools/TeleprompterPage';
import { ThumbnailStudioPage } from './pages/tools/ThumbnailStudioPage';
import { VoiceOverPage } from './pages/tools/VoiceOverPage';

function ToolRouter() {
  const { slug = '' } = useParams();
  switch (slug) {
    case 'thumbnail-studio':
      return <ThumbnailStudioPage />;
    case 'voice-over':
      return <VoiceOverPage />;
    case 'subtitle-studio':
      return <SubtitleStudioPage />;
    case 'teleprompter':
      return <TeleprompterPage />;
    case 'content-planner':
      return <ContentPlannerPage />;
    case 'analytics':
      return <AnalyticsPage />;
    case 'brand-kit':
      return <BrandKitPage />;
    case 'library':
      return <LibraryPage />;
    case 'ai-assistant':
      return <AiAssistantPage />;
    default: {
      const meta = getToolBySlug(slug);
      if (!meta) return <Navigate to="/" replace />;
      return <GeneratorWorkbench tool={meta} />;
    }
  }
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/tools/:slug" element={<ToolRouter />} />
        <Route path="/advertise" element={<AdvertisePage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
