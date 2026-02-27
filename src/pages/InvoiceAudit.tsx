import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, FileText, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import fraudDetectionAPI from '@/services/api';
import type { InvoiceAuditTrail } from '@/types';

const InvoiceAudit: React.FC = () => {
  const { invoiceId } = useParams<{ invoiceId: string }>();
  const [loading, setLoading] = useState(true);
  const [auditTrail, setAuditTrail] = useState<InvoiceAuditTrail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (invoiceId) {
      loadInvoiceAudit();
    }
  }, [invoiceId]);

  const loadInvoiceAudit = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fraudDetectionAPI.getInvoiceAudit(invoiceId!);
      setAuditTrail(data.audit_trail);
    } catch (err: any) {
      setError('Failed to load invoice audit trail.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64 bg-muted" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48 bg-muted" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-20 w-full bg-muted" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !auditTrail) {
    return (
      <div className="space-y-6">
        <Link to="/invoices">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Invoices
          </Button>
        </Link>
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error || 'Invoice not found'}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link to="/invoices">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Invoices
          </Button>
        </Link>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <FileText className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold text-foreground">Invoice Audit</h1>
              <p className="text-muted-foreground mt-1">{auditTrail.invoice_id}</p>
            </div>
          </div>
          {auditTrail.fraud_flags && (
            <Badge variant="destructive">
              <AlertTriangle className="h-3 w-3 mr-1" />
              Fraud Detected
            </Badge>
          )}
        </div>
      </div>

      {/* Invoice Details */}
      <Card>
        <CardHeader>
          <CardTitle>Invoice Details</CardTitle>
          <CardDescription>Basic invoice information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-sm text-muted-foreground">Invoice Type</p>
              <p className="text-lg font-medium">{auditTrail.invoice_type}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Amount</p>
              <p className="text-lg font-medium">₹{auditTrail.amount.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tax Amount</p>
              <p className="text-lg font-medium">₹{auditTrail.tax_amount.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Date</p>
              <p className="text-lg font-medium">{auditTrail.date}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Parties Involved */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Issuer</CardTitle>
            <CardDescription>Company that issued this invoice</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">GSTIN</p>
                <Link to={`/company/${auditTrail.issuer.gstin}`}>
                  <p className="text-lg font-medium hover:underline">{auditTrail.issuer.gstin}</p>
                </Link>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Company Name</p>
                <p className="text-lg font-medium">{auditTrail.issuer.name}</p>
              </div>
              <div className="flex items-center gap-2">
                {auditTrail.issuer.tax_paid ? (
                  <>
                    <CheckCircle className="h-4 w-4 text-success" />
                    <span className="text-sm text-success">Tax Paid</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-destructive" />
                    <span className="text-sm text-destructive">Tax Not Paid</span>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recipient</CardTitle>
            <CardDescription>Company that received this invoice</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground">GSTIN</p>
                <Link to={`/company/${auditTrail.recipient.gstin}`}>
                  <p className="text-lg font-medium hover:underline">{auditTrail.recipient.gstin}</p>
                </Link>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Company Name</p>
                <p className="text-lg font-medium">{auditTrail.recipient.name}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fraud Alerts */}
      {auditTrail.fraud_flags && auditTrail.related_frauds.length > 0 && (
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Fraud Alerts
            </CardTitle>
            <CardDescription>This invoice is involved in detected fraud cases</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {auditTrail.related_frauds.map((fraud, index) => (
                <div key={index} className="border border-destructive/20 rounded-lg p-3 bg-destructive/5">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="destructive">{fraud.severity}</Badge>
                    <Badge variant="outline">{fraud.fraud_type}</Badge>
                  </div>
                  <p className="text-sm">{fraud.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Audit Trail */}
      <Card>
        <CardHeader>
          <CardTitle>Audit Trail</CardTitle>
          <CardDescription>Chronological sequence of events for this invoice</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />

            {/* Timeline items */}
            <div className="space-y-6">
              {auditTrail.audit_trail.map((item, index) => {
                const isWarning = item.details.includes('⚠️');
                return (
                  <div key={index} className="relative pl-10">
                    {/* Timeline dot */}
                    <div
                      className={`absolute left-2.5 top-1.5 h-3 w-3 rounded-full border-2 ${
                        isWarning
                          ? 'bg-destructive border-destructive'
                          : 'bg-primary border-primary'
                      }`}
                    />

                    {/* Content */}
                    <div className={`rounded-lg border p-4 ${isWarning ? 'border-destructive/20 bg-destructive/5' : 'border-border'}`}>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-medium">{item.action}</p>
                          <p className="text-sm text-muted-foreground">
                            <Link to={`/company/${item.entity}`} className="hover:underline">
                              {item.entity}
                            </Link>
                          </p>
                        </div>
                        <Badge variant="outline">Step {item.step}</Badge>
                      </div>
                      <p className="text-sm">{item.details}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default InvoiceAudit;
