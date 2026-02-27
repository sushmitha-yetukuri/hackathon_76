import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Search } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import mockData from '../../backend/mock_data.json';

const Invoices: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredInvoices = mockData.invoices.filter(
    (invoice) =>
      invoice.invoice_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.issuer_gstin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.recipient_gstin.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Invoices</h1>
        <p className="text-muted-foreground mt-1">Invoice audit trails and verification</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Invoice List</CardTitle>
          <CardDescription>All invoices in the system</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by invoice ID or GSTIN..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>

            {filteredInvoices.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No invoices found</div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice ID</TableHead>
                      <TableHead>Issuer</TableHead>
                      <TableHead>Recipient</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Tax</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInvoices.map((invoice) => (
                      <TableRow key={invoice.invoice_id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            {invoice.invoice_id}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Link to={`/company/${invoice.issuer_gstin}`}>
                            <span className="text-sm hover:underline">{invoice.issuer_gstin}</span>
                          </Link>
                        </TableCell>
                        <TableCell>
                          <Link to={`/company/${invoice.recipient_gstin}`}>
                            <span className="text-sm hover:underline">{invoice.recipient_gstin}</span>
                          </Link>
                        </TableCell>
                        <TableCell>₹{invoice.amount.toLocaleString()}</TableCell>
                        <TableCell>₹{invoice.tax_amount.toLocaleString()}</TableCell>
                        <TableCell>{invoice.date}</TableCell>
                        <TableCell className="text-right">
                          <Link to={`/invoice/${invoice.invoice_id}`}>
                            <span className="text-sm text-primary hover:underline cursor-pointer">
                              View Audit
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

export default Invoices;
