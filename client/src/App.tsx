import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { AboutPage } from './pages/AboutPage';
import { FounderPage } from './pages/FounderPage';
import { ContactPage } from './pages/ContactPage';
import { PricingPage } from './pages/PricingPage';
import { FAQPage } from './pages/FAQPage';
import { PrivacyPage } from './pages/legal/PrivacyPage';
import { TermsPage } from './pages/legal/TermsPage';
import { CookiesPage } from './pages/legal/CookiesPage';
import { DisclaimerPage } from './pages/legal/DisclaimerPage';
import { AccessibilityPage } from './pages/legal/AccessibilityPage';
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { ProfilePage } from './pages/dashboard/ProfilePage';
import { ToolPlaceholderPage } from './pages/ToolPlaceholderPage';
import { PdfToolkitPage } from './pages/tools/PdfToolkitPage';
import { PdfCompressorPage } from './pages/tools/PdfCompressorPage';
import { ImageOptimizerPage } from './pages/tools/ImageOptimizerPage';
import { ImageConverterPage } from './pages/tools/ImageConverterPage';
import { QrGeneratorPage } from './pages/tools/QrGeneratorPage';
import { QrScannerPage } from './pages/tools/QrScannerPage';
import { WaizCipherPage } from './pages/tools/WaizCipherPage';
import { InvoiceGeneratorPage } from './pages/tools/InvoiceGeneratorPage';
import { GstCalculatorPage } from './pages/tools/GstCalculatorPage';
import { EmiCalculatorPage } from './pages/tools/EmiCalculatorPage';
import { PercentageCalculatorPage } from './pages/tools/PercentageCalculatorPage';
import { TextToolkitPage } from './pages/tools/TextToolkitPage';
import { NotFoundPage } from './pages/NotFoundPage';

export const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        {/* Core Public Pages */}
        <Route index element={<HomePage />} />
        <Route path="tools" element={<ExplorePage />} />
        
        {/* Phase 2 Core Launch Tools */}
        <Route path="tools/pdf-toolkit" element={<PdfToolkitPage />} />
        <Route path="tools/pdf-compressor" element={<PdfCompressorPage />} />
        <Route path="tools/image-optimizer" element={<ImageOptimizerPage />} />
        <Route path="tools/image-converter" element={<ImageConverterPage />} />
        <Route path="tools/qr-generator" element={<QrGeneratorPage />} />
        <Route path="tools/qr-scanner" element={<QrScannerPage />} />
        <Route path="tools/waizcipher" element={<WaizCipherPage />} />
        <Route path="tools/secret-message" element={<WaizCipherPage />} />

        {/* Phase 3 Productivity & Commercial Tools */}
        <Route path="tools/invoice-generator" element={<InvoiceGeneratorPage />} />
        <Route path="tools/gst-calculator" element={<GstCalculatorPage />} />
        <Route path="tools/emi-calculator" element={<EmiCalculatorPage />} />
        <Route path="tools/percentage-calculator" element={<PercentageCalculatorPage />} />
        <Route path="tools/text-toolkit" element={<TextToolkitPage />} />

        {/* Dynamic & Fallback Tool Route */}
        <Route path="tools/:slug" element={<ToolPlaceholderPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="founder" element={<FounderPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="pricing" element={<PricingPage />} />
        <Route path="faq" element={<FAQPage />} />

        {/* Legal & Compliance Pages */}
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="terms" element={<TermsPage />} />
        <Route path="cookies" element={<CookiesPage />} />
        <Route path="disclaimer" element={<DisclaimerPage />} />
        <Route path="accessibility" element={<AccessibilityPage />} />

        {/* User Workspace & Account */}
        <Route path="login" element={<LoginPage />} />
        <Route path="signup" element={<SignupPage />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="profile" element={<ProfilePage />} />

        {/* 404 Route */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};

export default App;

