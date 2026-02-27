import type { ReactNode } from 'react';
import MainLayout from './components/layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import FraudAlerts from './pages/FraudAlerts';
import Companies from './pages/Companies';
import CompanyDetail from './pages/CompanyDetail';
import Invoices from './pages/Invoices';
import InvoiceAudit from './pages/InvoiceAudit';
import DataIngestion from './pages/DataIngestion';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Main',
    path: '/',
    element: <MainLayout />,
    visible: false
  },
  {
    name: 'Dashboard',
    path: '/',
    element: <Dashboard />
  },
  {
    name: 'Fraud Alerts',
    path: '/fraud-alerts',
    element: <FraudAlerts />
  },
  {
    name: 'Companies',
    path: '/companies',
    element: <Companies />
  },
  {
    name: 'Company Detail',
    path: '/company/:gstin',
    element: <CompanyDetail />
  },
  {
    name: 'Invoices',
    path: '/invoices',
    element: <Invoices />
  },
  {
    name: 'Invoice Audit',
    path: '/invoice/:invoiceId',
    element: <InvoiceAudit />
  },
  {
    name: 'Data Ingestion',
    path: '/ingest',
    element: <DataIngestion />
  }
];

export default routes;
