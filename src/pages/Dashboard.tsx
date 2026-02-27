import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, TrendingUp, Shield, Activity, ArrowRight, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import fraudDetectionAPI from '@/services/api';
import type { RiskProfile, FraudStatistics } from '@/types';
import { toast } from 'sonner';

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [statistics, setStatistics] = useState<FraudStatistics | null>(null);
  const [highRiskCompanies, setHighRiskCompanies] = useState<RiskProfile[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fraudDetectionAPI.getFraudStatistics();
      setStatistics(data.statistics);
      setHighRiskCompanies(data.high_risk_companies.slice(0, 10));
    } catch (err: any) {
      if (err.response?.status === 400) {
        setError('No fraud detection has been run yet. Please ingest data and run detection first.');
      } else {
        setError('Failed to load dashboard data. Please ensure the backend is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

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

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">GST Fraud Detection Overview</p>
        </div>

        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
            <CardDescription>Follow these steps to start detecting fraud</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                1
              </div>
              <div>
                <p className="font-medium">Ingest Data</p>
                <p className="text-sm text-muted-foreground">Upload company, invoice, and return data</p>
                <Link to="/ingest">
                  <Button className="mt-2" size="sm">
                    Go to Data Ingestion
                  </Button>
                </Link>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground font-bold">
                2
              </div>
              <div>
                <p className="font-medium">Run Detection</p>
                <p className="text-sm text-muted-foreground">Analyze data for fraud patterns</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground font-bold">
                3
              </div>
              <div>
                <p className="font-medium">Review Results</p>
                <p className="text-sm text-muted-foreground">View fraud alerts and risk profiles</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-9 w-48 bg-muted" />
          <Skeleton className="h-5 w-64 mt-2 bg-muted" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">GST Fraud Detection Overview</p>
        </div>
        <Button onClick={loadData} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Frauds</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.total_frauds_detected || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Detected fraud cases</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">High Risk</CardTitle>
            <TrendingUp className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.risk_distribution.HIGH || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">High-risk companies</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Medium Risk</CardTitle>
            <Activity className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.risk_distribution.MEDIUM || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Medium-risk companies</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">At Risk</CardTitle>
            <Shield className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.total_companies_at_risk || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Total companies</p>
          </CardContent>
        </Card>
      </div>

      {/* Fraud Type Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Fraud Type Distribution</CardTitle>
          <CardDescription>Breakdown of detected fraud types</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {statistics?.fraud_type_distribution &&
              Object.entries(statistics.fraud_type_distribution).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    <span className="text-sm font-medium">{getFraudTypeLabel(type)}</span>
                  </div>
                  <Badge variant="secondary">{count}</Badge>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* High Risk Companies */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>High Risk Companies</CardTitle>
              <CardDescription>Companies with highest fraud risk scores</CardDescription>
            </div>
            <Link to="/fraud-alerts">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {highRiskCompanies.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No high-risk companies found</p>
            ) : (
              highRiskCompanies.map((company) => (
                <Link key={company.gstin} to={`/company/${company.gstin}`}>
                  <div className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent transition-colors cursor-pointer">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{company.gstin}</p>
                        <Badge variant={getRiskColor(company.risk_level)}>{company.risk_level}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {company.fraud_count} fraud{company.fraud_count !== 1 ? 's' : ''} detected
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-destructive">{company.risk_score}</p>
                      <p className="text-xs text-muted-foreground">Risk Score</p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
