// API service for GST Fraud Detection System
import axios from 'axios';
import type {
  IngestDataRequest,
  DetectFraudResponse,
  RiskProfile,
  AuditReport,
  InvoiceAuditTrail,
  FraudStatistics,
  FraudResult
} from '@/types';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const fraudDetectionAPI = {
  // Ingest data and build graph
  ingestData: async (data: IngestDataRequest) => {
    const response = await api.post('/ingest-data', data);
    return response.data;
  },

  // Run fraud detection
  detectFraud: async (): Promise<DetectFraudResponse> => {
    const response = await api.post('/detect-fraud');
    return response.data;
  },

  // Get company risk profile
  getCompanyRisk: async (gstin: string): Promise<{ risk_profile: RiskProfile; audit_report: AuditReport }> => {
    const response = await api.get(`/company-risk/${gstin}`);
    return response.data;
  },

  // Get invoice audit trail
  getInvoiceAudit: async (invoiceId: string): Promise<{ audit_trail: InvoiceAuditTrail }> => {
    const response = await api.get(`/invoice-audit/${invoiceId}`);
    return response.data;
  },

  // Get fraud statistics
  getFraudStatistics: async (): Promise<{
    statistics: FraudStatistics;
    high_risk_companies: RiskProfile[];
    all_frauds: FraudResult[];
  }> => {
    const response = await api.get('/fraud-statistics');
    return response.data;
  },

  // Health check
  healthCheck: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default fraudDetectionAPI;
