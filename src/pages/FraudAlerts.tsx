import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Filter, Search } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import fraudDetectionAPI from '@/services/api';
import type { FraudResult } from '@/types';

const FraudAlerts: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [frauds, setFrauds] = useState<FraudResult[]>([]);
  const [filteredFrauds, setFilteredFrauds] = useState<FraudResult[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadFrauds();
  }, []);

  useEffect(() => {
    filterFrauds();
  }, [frauds, searchTerm, severityFilter, typeFilter]);

  const loadFrauds = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fraudDetectionAPI.getFraudStatistics();
      setFrauds(data.all_frauds);
    } catch (err: any) {
      if (err.response?.status === 400) {
        setError('No fraud detection has been run yet. Please ingest data and run detection first.');
      } else {
        setError('Failed to load fraud alerts.');
      }
    } finally {
      setLoading(false);
    }
  };

  const filterFrauds = () => {
    let filtered = [...frauds];

    if (searchTerm) {
      filtered = filtered.filter(
        (fraud) =>
          fraud.gstin.toLowerCase().includes(searchTerm.toLowerCase()) ||
          fraud.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (severityFilter !== 'all') {
      filtered = filtered.filter((fraud) => fraud.severity === severityFilter);
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter((fraud) => fraud.fraud_type === typeFilter);
    }

    setFilteredFrauds(filtered);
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

  const fraudTypes = Array.from(new Set(frauds.map((f) => f.fraud_type)));

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Fraud Alerts</h1>
          <p className="text-muted-foreground mt-1">Detected fraud cases and violations</p>
        </div>
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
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
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-full bg-muted" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-3/4 bg-muted" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Fraud Alerts</h1>
        <p className="text-muted-foreground mt-1">Detected fraud cases and violations</p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by GSTIN or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="HIGH">High</SelectItem>
                <SelectItem value="MEDIUM">Medium</SelectItem>
                <SelectItem value="LOW">Low</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {fraudTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {getFraudTypeLabel(type)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredFrauds.length} of {frauds.length} fraud alerts
        </p>
      </div>

      {/* Fraud List */}
      <div className="space-y-4">
        {filteredFrauds.length === 0 ? (
          <Card>
            <CardContent className="py-8">
              <p className="text-center text-muted-foreground">No fraud alerts match your filters</p>
            </CardContent>
          </Card>
        ) : (
          filteredFrauds.map((fraud, index) => (
            <Card key={index} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={getSeverityColor(fraud.severity)}>{fraud.severity}</Badge>
                      <Badge variant="outline">{getFraudTypeLabel(fraud.fraud_type)}</Badge>
                    </div>
                    <CardTitle className="text-lg">
                      <Link to={`/company/${fraud.gstin}`} className="hover:underline">
                        {fraud.gstin}
                      </Link>
                    </CardTitle>
                    <CardDescription className="mt-2">{fraud.description}</CardDescription>
                  </div>
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Involved Entities:</span>
                    <span className="font-medium">{fraud.involved_entities.length}</span>
                  </div>
                  {fraud.evidence && Object.keys(fraud.evidence).length > 0 && (
                    <div className="mt-3 p-3 bg-muted rounded-lg">
                      <p className="text-xs font-medium text-muted-foreground mb-2">Evidence:</p>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {Object.entries(fraud.evidence).map(([key, value]) => (
                          <div key={key}>
                            <span className="text-muted-foreground">{key}: </span>
                            <span className="font-medium">
                              {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default FraudAlerts;
