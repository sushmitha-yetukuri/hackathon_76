import React, { useState } from 'react';
import { Upload, Play, CheckCircle, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import fraudDetectionAPI from '@/services/api';
import mockData from '../../backend/mock_data.json';
import { toast } from 'sonner';

const DataIngestion: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [ingested, setIngested] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [detected, setDetected] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stats, setStats] = useState<any>(null);
  const [fraudResults, setFraudResults] = useState<any>(null);

  const handleIngestData = async () => {
    try {
      setLoading(true);
      setProgress(30);
      
      const response = await fraudDetectionAPI.ingestData(mockData as any);
      
      setProgress(100);
      setStats(response.graph_statistics);
      setIngested(true);
      toast.success('Data ingested successfully!');
    } catch (error: any) {
      toast.error('Failed to ingest data: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleDetectFraud = async () => {
    try {
      setDetecting(true);
      setProgress(0);
      
      // Simulate progress
      const interval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 10, 90));
      }, 200);
      
      const response = await fraudDetectionAPI.detectFraud();
      
      clearInterval(interval);
      setProgress(100);
      setFraudResults(response);
      setDetected(true);
      toast.success(`Detected ${response.frauds_detected} fraud cases!`);
    } catch (error: any) {
      toast.error('Failed to detect fraud: ' + (error.message || 'Unknown error'));
    } finally {
      setDetecting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Data Ingestion</h1>
        <p className="text-muted-foreground mt-1">Load GST data and run fraud detection</p>
      </div>

      {/* Step 1: Ingest Data */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                  1
                </div>
                Ingest Data
              </CardTitle>
              <CardDescription className="mt-2">
                Load company, invoice, and return data into the knowledge graph
              </CardDescription>
            </div>
            {ingested && <CheckCircle className="h-6 w-6 text-success" />}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm font-medium mb-2">Mock Dataset Included:</p>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• 10 companies with various statuses</li>
              <li>• 12 invoices with different transaction patterns</li>
              <li>• 14 GST returns (GSTR1 and GSTR3B)</li>
              <li>• Examples of all 5 fraud types</li>
            </ul>
          </div>

          {loading && (
            <div className="space-y-2">
              <Progress value={progress} />
              <p className="text-sm text-muted-foreground text-center">Building knowledge graph...</p>
            </div>
          )}

          {stats && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertTitle>Data Ingested Successfully</AlertTitle>
              <AlertDescription>
                <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                  <div>Total Nodes: {stats.total_nodes}</div>
                  <div>Total Edges: {stats.total_edges}</div>
                  <div>Companies: {stats.companies}</div>
                  <div>Invoices: {stats.invoices}</div>
                  <div>Returns: {stats.returns}</div>
                </div>
              </AlertDescription>
            </Alert>
          )}

          <Button onClick={handleIngestData} disabled={loading || ingested} className="w-full">
            <Upload className="h-4 w-4 mr-2" />
            {ingested ? 'Data Already Ingested' : 'Ingest Mock Data'}
          </Button>
        </CardContent>
      </Card>

      {/* Step 2: Run Fraud Detection */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full font-bold ${
                    ingested ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                  }`}
                >
                  2
                </div>
                Run Fraud Detection
              </CardTitle>
              <CardDescription className="mt-2">
                Analyze the graph for fraud patterns using detection algorithms
              </CardDescription>
            </div>
            {detected && <CheckCircle className="h-6 w-6 text-success" />}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm font-medium mb-2">Detection Rules:</p>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Fake Invoice Fraud - Invoices without GSTR1 filing</li>
              <li>• ITC Without Payment - ITC claimed from non-paying suppliers</li>
              <li>• Circular Trading - Cycle detection in transaction graph</li>
              <li>• Missing Trader - Inactive companies with unpaid liabilities</li>
              <li>• GSTIN Misuse - Unusual transaction patterns</li>
            </ul>
          </div>

          {detecting && (
            <div className="space-y-2">
              <Progress value={progress} />
              <p className="text-sm text-muted-foreground text-center">Running fraud detection algorithms...</p>
            </div>
          )}

          {fraudResults && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Fraud Detection Complete</AlertTitle>
              <AlertDescription>
                <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                  <div>Total Frauds: {fraudResults.frauds_detected}</div>
                  <div>High Risk: {fraudResults.high_risk_companies}</div>
                  <div>Medium Risk: {fraudResults.fraud_summary.risk_distribution.MEDIUM}</div>
                  <div>Low Risk: {fraudResults.fraud_summary.risk_distribution.LOW}</div>
                </div>
              </AlertDescription>
            </Alert>
          )}

          <Button onClick={handleDetectFraud} disabled={!ingested || detecting || detected} className="w-full">
            <Play className="h-4 w-4 mr-2" />
            {detected ? 'Detection Complete' : 'Run Fraud Detection'}
          </Button>
        </CardContent>
      </Card>

      {/* Step 3: View Results */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full font-bold ${
                detected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}
            >
              3
            </div>
            View Results
          </CardTitle>
          <CardDescription>Explore fraud alerts and company risk profiles</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" className="w-full" disabled={!detected} asChild>
            <a href="/">View Dashboard</a>
          </Button>
          <Button variant="outline" className="w-full" disabled={!detected} asChild>
            <a href="/fraud-alerts">View Fraud Alerts</a>
          </Button>
          <Button variant="outline" className="w-full" disabled={!detected} asChild>
            <a href="/companies">View Companies</a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default DataIngestion;
