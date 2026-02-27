import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Building2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import fraudDetectionAPI from '@/services/api';
import type { RiskProfile } from '@/types';

const Companies: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [companies, setCompanies] = useState<RiskProfile[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<RiskProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCompanies();
  }, []);

  useEffect(() => {
    filterCompanies();
  }, [companies, searchTerm]);

  const loadCompanies = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fraudDetectionAPI.getFraudStatistics();
      setCompanies(data.high_risk_companies);
    } catch (err: any) {
      if (err.response?.status === 400) {
        setError('No fraud detection has been run yet. Please ingest data and run detection first.');
      } else {
        setError('Failed to load companies.');
      }
    } finally {
      setLoading(false);
    }
  };

  const filterCompanies = () => {
    if (!searchTerm) {
      setFilteredCompanies(companies);
      return;
    }

    const filtered = companies.filter((company) =>
      company.gstin.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCompanies(filtered);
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

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Companies</h1>
          <p className="text-muted-foreground mt-1">Company risk profiles</p>
        </div>
        <Alert>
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
        <Card>
          <CardContent className="pt-6">
            <Skeleton className="h-64 w-full bg-muted" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Companies</h1>
        <p className="text-muted-foreground mt-1">Company risk profiles and fraud analysis</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Company List</CardTitle>
          <CardDescription>Companies with detected fraud risks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by GSTIN..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>

            {filteredCompanies.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No companies found
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>GSTIN</TableHead>
                      <TableHead>Risk Level</TableHead>
                      <TableHead>Risk Score</TableHead>
                      <TableHead>Frauds</TableHead>
                      <TableHead>Fraud Types</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCompanies.map((company) => (
                      <TableRow key={company.gstin}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                            {company.gstin}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getRiskColor(company.risk_level)}>
                            {company.risk_level}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="font-bold text-destructive">{company.risk_score}</span>
                        </TableCell>
                        <TableCell>{company.fraud_count}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {company.fraud_types.slice(0, 2).map((type) => (
                              <Badge key={type} variant="outline" className="text-xs">
                                {type.split('_')[0]}
                              </Badge>
                            ))}
                            {company.fraud_types.length > 2 && (
                              <Badge variant="outline" className="text-xs">
                                +{company.fraud_types.length - 2}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Link to={`/company/${company.gstin}`}>
                            <span className="text-sm text-primary hover:underline cursor-pointer">
                              View Details
                            </span>
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Companies;
