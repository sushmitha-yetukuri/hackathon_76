import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from 'next-themes';
import IntersectObserver from '@/components/common/IntersectObserver';
import { Toaster } from '@/components/ui/sonner';
import MainLayout from '@/components/layouts/MainLayout';
import Dashboard from '@/pages/Dashboard';
import FraudAlerts from '@/pages/FraudAlerts';
import Companies from '@/pages/Companies';
import CompanyDetail from '@/pages/CompanyDetail';
import Invoices from '@/pages/Invoices';
import InvoiceAudit from '@/pages/InvoiceAudit';
import DataIngestion from '@/pages/DataIngestion';

const App: React.FC = () => {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <Router>
        <IntersectObserver />
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="fraud-alerts" element={<FraudAlerts />} />
            <Route path="companies" element={<Companies />} />
            <Route path="company/:gstin" element={<CompanyDetail />} />
            <Route path="invoices" element={<Invoices />} />
            <Route path="invoice/:invoiceId" element={<InvoiceAudit />} />
            <Route path="ingest" element={<DataIngestion />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster />
      </Router>
    </ThemeProvider>
  );
};

export default App;
