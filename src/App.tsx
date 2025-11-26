// Main App - Router Setup
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { LandingPage, CustomerPortal, DriverPortal, AdminPortal } from './pages';

const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <Routes>
          {/* Landing Page */}
          <Route path="/" element={<LandingPage />} />

          {/* Customer Portal */}
          <Route path="/customer" element={<CustomerPortal />} />
          <Route path="/customer/history" element={<CustomerPortal />} />
          <Route path="/customer/track/:ticketId" element={<CustomerPortal />} />

          {/* Driver Portal */}
          <Route path="/driver" element={<DriverPortal />} />
          <Route path="/driver/earnings" element={<DriverPortal />} />
          <Route path="/driver/history" element={<DriverPortal />} />

          {/* Admin Portal */}
          <Route path="/admin" element={<AdminPortal />} />
          <Route path="/admin/tickets" element={<AdminPortal />} />
          <Route path="/admin/drivers" element={<AdminPortal />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AppProvider>
  );
};

export default App;
