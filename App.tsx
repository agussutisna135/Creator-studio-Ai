import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { Layout } from './Layout.tsx';
import { GeneratorWorkbench } from './GeneratorWorkbench.tsx';
import { getToolBySlug } from './tools.ts';
import { AdminPage } from './AdminPage.tsx';
import { AdvertisePage } from './AdvertisePage.tsx';
import { DashboardPage } from './DashboardPage.tsx';
import { AboutPage, ContactPage, PrivacyPage, TermsPage } from './InfoPages.tsx';
import { AiAssistantPage } from './AiAssistantPage.tsx';
import { AnalyticsPage } from './AnalyticsPage.tsx';
import { BrandKitPage } from './BrandKitPage.tsx';
import { ContentPlannerPage } from './ContentPlannerPage.tsx';
import { LibraryPage } from './LibraryPage.tsx';
import { SubtitleStudioPage } from './SubtitleStudioPage.tsx';
import { TeleprompterPage } from './TeleprompterPage.tsx';
import { ThumbnailStudioPage } from './ThumbnailStudioPage.tsx';
import { VoiceOverPage } from './VoiceOverPage.tsx';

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
