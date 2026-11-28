import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { FoodwiseProvider } from './context/FoodwiseContext';
import { OnboardingModal } from './components/OnboardingModal';
import { FloatingVoiceAssistant } from './voice/FloatingVoiceAssistant';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { InventoryPage } from './pages/InventoryPage';
import { ExpiryPage } from './pages/ExpiryPage';
import { ScannerPage } from './pages/ScannerPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ChefPage } from './pages/ChefPage';
import { MealPlannerPage } from './pages/MealPlannerPage';
import { RescuePage } from './pages/RescuePage';
import { FarmerConnectPage } from './pages/FarmerConnectPage';
import { DonationsPage } from './pages/DonationsPage';
import { NgosPage } from './pages/NgosPage';
import { CommunityRequestsPage } from './pages/CommunityRequestsPage';
import { PricesPage } from './pages/PricesPage';
import { ImpactPage } from './pages/ImpactPage';
import { AwarenessPage } from './pages/AwarenessPage';
import { HistoryPage } from './pages/HistoryPage';

const ScrollManager: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export const AppRoutes: React.FC = () => (
  <>
    <ScrollManager />
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/inventory" element={<InventoryPage />} />
      <Route path="/expiry" element={<ExpiryPage />} />
      <Route path="/scanner" element={<ScannerPage />} />
      <Route path="/notifications" element={<NotificationsPage />} />
      <Route path="/chef" element={<ChefPage />} />
      <Route path="/meal-planner" element={<MealPlannerPage />} />
      <Route path="/rescue" element={<RescuePage />} />
      <Route path="/farmer-connect" element={<FarmerConnectPage />} />
      <Route path="/donations" element={<DonationsPage />} />
      <Route path="/ngos" element={<NgosPage />} />
      <Route path="/community-requests" element={<CommunityRequestsPage />} />
      <Route path="/prices" element={<PricesPage />} />
      <Route path="/impact" element={<ImpactPage />} />
      <Route path="/awareness" element={<AwarenessPage />} />
      <Route path="/history" element={<HistoryPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <OnboardingModal />
    <FloatingVoiceAssistant />
  </>
);

export default function App() {
  return (
    <FoodwiseProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </FoodwiseProvider>
  );
}
