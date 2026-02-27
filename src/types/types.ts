// Type definitions for GST Fraud Detection System

export interface Company {
  gstin: string;
  name: string;
  status: 'active' | 'inactive' | 'cancelled' | 'suspended';
}

export interface Invoice {
  invoice_id: string;
  issuer_gstin: string;
  recipient_gstin: string;
  amount: number;
  tax_amount: number;
  date: string;
  invoice_type: string;
}

export interface Return {
  return_id: string;
  gstin: string;
  return_type: 'GSTR1' | 'GSTR3B';
  filing_status: string;
  period: string;
  total_tax?: number;
  tax_paid?: number;
  itc_claimed?: number;
}

export interface FraudEvidence {
  [key: string]: any;
}

export interface FraudResult {
  fraud_type: string;
  gstin: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
  evidence: FraudEvidence;
  involved_entities: string[];
}

export interface RiskProfile {
  gstin: string;
  risk_score: number;
  risk_level: 'HIGH' | 'MEDIUM' | 'LOW';
  fraud_count: number;
  fraud_types: string[];
  explanations: Array<{
    fraud_type: string;
    severity: string;
    description: string;
    score_contribution: number;
  }>;
  frauds: FraudResult[];
}

export interface TransactionSummary {
  invoices_issued: number;
  invoices_received: number;
  total_issued_value: number;
  total_itc_claimed: number;
  total_tax_paid: number;
  net_tax_position: number;
}

export interface RelatedEntities {
  suppliers: string[];
  customers: string[];
  total_suppliers: number;
  total_customers: number;
}

export interface AuditReport {
  gstin: string;
  company_name: string;
  status: string;
  audit_date: string;
  risk_profile: RiskProfile;
  fraud_summary: {
    total_frauds: number;
    fraud_types: string[];
    highest_severity: string;
  };
  detailed_findings: Array<{
    fraud_type: string;
    severity: string;
    description: string;
    evidence: FraudEvidence;
    rule_triggered: string;
  }>;
  transaction_summary: TransactionSummary;
  related_entities: RelatedEntities;
  recommendations: string[];
}

export interface InvoiceAuditTrail {
  invoice_id: string;
  invoice_type: string;
  amount: number;
  tax_amount: number;
  date: string;
  issuer: {
    gstin: string;
    name: string;
    tax_paid: boolean;
  };
  recipient: {
    gstin: string;
    name: string;
  };
  fraud_flags: boolean;
  related_frauds: Array<{
    fraud_type: string;
    severity: string;
    description: string;
  }>;
  audit_trail: Array<{
    step: number;
    action: string;
    entity: string;
    details: string;
  }>;
}

export interface FraudStatistics {
  total_companies_at_risk: number;
  total_frauds_detected: number;
  risk_distribution: {
    HIGH: number;
    MEDIUM: number;
    LOW: number;
  };
  fraud_type_distribution: {
    [key: string]: number;
  };
}

export interface IngestDataRequest {
  companies: Company[];
  invoices: Invoice[];
  returns: Return[];
}

export interface DetectFraudResponse {
  status: string;
  frauds_detected: number;
  high_risk_companies: number;
  fraud_summary: FraudStatistics;
  top_risk_companies: RiskProfile[];
}
