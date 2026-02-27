import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Building2, AlertTriangle, TrendingUp, FileText, Users } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import fraudDetectionAPI from '@/services/api';
import type { RiskProfile, AuditReport } from '@/types';

const CompanyDetail: React.FC = () => {
  const { gstin } = useParams<{ gstin: string }>();
  const [loading, setLoading] = useState(true);
  const [riskProfile, setRiskProfile] = useState<RiskProfile | null>(null);
  const [auditReport, setAuditReport] = useState<AuditReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (gstin) {
      loadCompanyData();
    }
  }, [gstin]);

  const loadCompanyData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fraudDetectionAPI.getCompanyRisk(gstin!);
      setRiskProfile(data.risk_profile);
      setAuditReport(data.audit_report);
    } catch (err: any) {
      setError('Failed to load company data. Please ensure fraud detection has been run.');
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'HIGH':
        return 'destructive';
      case 'MEDIUM':
        return 'warning';
      default:
        return 'secondary';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'HIGH':
        return 'destructive';
      case 'MEDIUM':
        return 'warning';
      default:
        return 'secondary';
    }
  };

  const getFraudTypeLabel = (type: string) => {
    const labels: { [key: string]: string } = {
      FAKE_INVOICE_FRAUD: 'Fake Invoice',
      ITC_WITHOUT_PAYMENT: 'ITC Without Payment',
      CIRCULAR_TRADING: 'Circular Trading',
      MISSING_TRADER: 'Missing Trader',
      GSTIN_MISUSE: 'GSTIN Misuse',
    };
    return labels[type] || type;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64 bg-muted" />
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-4 w-24 bg-muted" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 bg-muted" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error || !auditReport) {
    return (
      <div className="space-y-6">
        <Link to="/companies">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Companies
          </Button>
        </Link>
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error || 'Company not found'}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link to="/companies">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Companies
          </Button>
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3">
              <Building2 className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-3xl font-bold text-foreground">{auditReport.company_name}</h1>
                <p className="text-muted-foreground mt-1">{auditReport.gstin}</p>
              </div>
            </div>
          </div>
          <Badge variant={auditReport.status === 'active' ? 'secondary' : 'destructive'}>
            {auditReport.status.toUpperCase()}
          </Badge>
        </div>
      </div>

      {/* Risk Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Risk Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{riskProfile?.risk_score || 0}</div>
            <Badge variant={getRiskColor(riskProfile?.risk_level || 'LOW')} className="mt-2">
              {riskProfile?.risk_level || 'LOW'} RISK
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Frauds Detected</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{auditReport.fraud_summary.total_frauds}</div>
            <p className="text-xs text-muted-foreground mt-2">
              Highest: {auditReport.fraud_summary.highest_severity}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Fraud Types</CardTitle>
            <FileText className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{auditReport.fraud_summary.fraud_types.length}</div>
            <p className="text-xs text-muted-foreground mt-2">Different fraud patterns</p>
          </CardContent>
        </Card>
      </div>

      {/* Transaction Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction Summary</CardTitle>
          <CardDescription>Overview of company's GST transactions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Invoices Issued</p>
              <p className="text-2xl font-bold">{auditReport.transaction_summary.invoices_issued}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Value: ₹{auditReport.transaction_summary.total_issued_value.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ITC Claimed</p>
              <p className="text-2xl font-bold">
                ₹{auditReport.transaction_summary.total_itc_claimed.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                From {auditReport.transaction_summary.invoices_received} invoices
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tax Paid</p>
              <p className="text-2xl font-bold">
                ₹{auditReport.transaction_summary.total_tax_paid.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Net: ₹{auditReport.transaction_summary.net_tax_position.toLocaleString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Related Entities */}
      <Card>
        <CardHeader>
          <CardTitle>Related Entities</CardTitle>
          <CardDescription>Suppliers and customers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Users className="h-4 w-4 text-primary" />
                <p className="font-medium">Suppliers ({auditReport.related_entities.total_suppliers})</p>
              </div>
              <div className="space-y-2">
                {auditReport.related_entities.suppliers.slice(0, 5).map((supplier) => (
                  <Link key={supplier} to={`/company/${supplier}`}>
                    <div className="text-sm p-2 rounded bg-muted hover:bg-accent transition-colors">
                      {supplier}
                    </div>
                  </Link>
                ))}
                {auditReport.related_entities.suppliers.length > 5 && (
                  <p className="text-xs text-muted-foreground">
                    +{auditReport.related_entities.suppliers.length - 5} more
                  </p>
                )}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Users className="h-4 w-4 text-primary" />
                <p className="font-medium">Customers ({auditReport.related_entities.total_customers})</p>
              </div>
              <div className="space-y-2">
                {auditReport.related_entities.customers.slice(0, 5).map((customer) => (
                  <Link key={customer} to={`/company/${customer}`}>
                    <div className="text-sm p-2 rounded bg-muted hover:bg-accent transition-colors">
                      {customer}
                    </div>
                  </Link>
                ))}
                {auditReport.related_entities.customers.length > 5 && (
                  <p className="text-xs text-muted-foreground">
                    +{auditReport.related_entities.customers.length - 5} more
                  </p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Findings */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Findings</CardTitle>
          <CardDescription>Fraud detection results and evidence</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {auditReport.detailed_findings.map((finding, index) => (
              <div key={index} className="border border-border rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Badge variant={getSeverityColor(finding.severity)}>{finding.severity}</Badge>
                    <Badge variant="outline">{getFraudTypeLabel(finding.fraud_type)}</Badge>
                  </div>
                </div>
                <p className="text-sm mb-3">{finding.description}</p>
                <div className="text-xs text-muted-foreground bg-muted p-3 rounded">
                  <p className="font-medium mb-1">Detection Rule:</p>
                  <p>{finding.rule_triggered}</p>
                </div>
                {finding.evidence && Object.keys(finding.evidence).length > 0 && (
                  <div className="mt-3 text-xs">
                    <p className="font-medium text-muted-foreground mb-2">Evidence:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(finding.evidence).map(([key, value]) => (
                        <div key={key} className="flex justify-between">
                          <span className="text-muted-foreground">{key}:</span>
                          <span className="font-medium">
                            {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Recommendations</CardTitle>
          <CardDescription>Suggested actions for investigation</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {auditReport.recommendations.map((recommendation, index) => (
              <li key={index} className="flex items-start gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2" />
                <span className="text-sm">{recommendation}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default CompanyDetail;
