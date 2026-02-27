"""
Fraud Detection Rules Module
Implements GST fraud detection using graph algorithms with filing timeline awareness
"""

import networkx as nx
from typing import List, Dict, Any, Set, Tuple, Optional
from datetime import datetime, date


class FraudDetector:
    """Detects various types of GST fraud using graph traversal and analysis"""
    
    def __init__(self, graph: nx.DiGraph, current_system_date: Optional[str] = None):
        self.graph = graph
        self.fraud_results = []
        self.compliance_scores: Dict[str, int] = {}
        
        # Parse configurable system date (defaults to today)
        if current_system_date:
            self.current_date = datetime.strptime(current_system_date, '%Y-%m-%d').date()
        else:
            self.current_date = date.today()
    
    def detect_all_frauds(self) -> List[Dict[str, Any]]:
        """Run all fraud detection rules and return results"""
        self.fraud_results = []
        
        # Get all company nodes
        companies = [n for n, d in self.graph.nodes(data=True) if d.get('node_type') == 'company']
        
        # Step 1: Calculate compliance scores for all companies
        self.compliance_scores = self._calculate_compliance_scores(companies)
        
        # Store scores on graph nodes for downstream access
        for gstin, score in self.compliance_scores.items():
            if gstin in self.graph.nodes:
                self.graph.nodes[gstin]['compliance_score'] = score
        
        for company in companies:
            # Rule 1: Fake Invoice Fraud
            self._detect_fake_invoice_fraud(company)
            
            # Rule 2: ITC Claimed Without Tax Payment (timeline-aware)
            self._detect_itc_without_payment(company)
            
            # Rule 3: Missing Trader Fraud
            self._detect_missing_trader(company)
            
            # Rule 4: GSTIN Misuse
            self._detect_gstin_misuse(company)
        
        # Rule 5: Circular Trading Scam (requires cycle detection across all companies)
        self._detect_circular_trading()
        
        return self.fraud_results
    
    def get_compliance_scores(self) -> Dict[str, int]:
        """Return calculated compliance scores per company"""
        return self.compliance_scores
    
    def _calculate_compliance_scores(self, companies: List[str]) -> Dict[str, int]:
        """
        Calculate compliance score per supplier.
        
        Scoring:
        - Base: 100
        - -20 per late filing (filing_date > return_due_date)
        - -30 per unpaid tax after GSTR3B deadline
        - -10 if company status is inactive/cancelled/suspended
        """
        scores = {}
        
        for company in companies:
            score = 100
            company_data = self.graph.nodes[company]
            
            # Penalty for inactive/cancelled/suspended status
            if company_data.get('status') in ('inactive', 'cancelled', 'suspended'):
                score -= 10
            
            # Iterate return nodes connected to this company
            for successor in self.graph.successors(company):
                node_data = self.graph.nodes[successor]
                if node_data.get('node_type') != 'return':
                    continue
                
                due_date_str = node_data.get('return_due_date', '')
                filing_date_str = node_data.get('filing_date', '')
                
                # Late filing penalty
                if due_date_str and filing_date_str:
                    try:
                        due_dt = datetime.strptime(due_date_str, '%Y-%m-%d').date()
                        filing_dt = datetime.strptime(filing_date_str, '%Y-%m-%d').date()
                        if filing_dt > due_dt:
                            score -= 20
                    except ValueError:
                        pass
                
                # Unpaid tax after GSTR3B deadline
                if node_data.get('return_type') == 'GSTR3B' and due_date_str:
                    try:
                        due_dt = datetime.strptime(due_date_str, '%Y-%m-%d').date()
                    except ValueError:
                        continue
                    
                    edge_data = self.graph.edges[company, successor]
                    tax_paid = edge_data.get('tax_paid', edge_data.get('amount', 0))
                    
                    if tax_paid <= 0 and self.current_date > due_dt:
                        score -= 30
            
            scores[company] = max(0, min(100, score))
        
        return scores
    
    def _detect_fake_invoice_fraud(self, gstin: str):
        """
        Detect fake invoice fraud:
        Company issues invoices but doesn't file GSTR1 or files with mismatched amounts
        """
        # Get all invoices issued by this company
        issued_invoices = []
        for successor in self.graph.successors(gstin):
            edge_data = self.graph.edges[gstin, successor]
            if edge_data.get('edge_type') == 'ISSUED':
                node_data = self.graph.nodes[successor]
                if node_data.get('node_type') == 'invoice':
                    issued_invoices.append({
                        'invoice_id': successor,
                        'tax_amount': edge_data.get('tax_amount', 0)
                    })
        
        if not issued_invoices:
            return
        
        # Check if GSTR1 was filed
        gstr1_filed = False
        gstr1_tax = 0
        for successor in self.graph.successors(gstin):
            edge_data = self.graph.edges[gstin, successor]
            if edge_data.get('edge_type') == 'FILED_GSTR1':
                gstr1_filed = True
                gstr1_tax = edge_data.get('total_tax', 0)
                break
        
        # Calculate total tax from issued invoices
        total_invoice_tax = sum(inv['tax_amount'] for inv in issued_invoices)
        
        # Fraud detected if GSTR1 not filed or mismatch > 20%
        if not gstr1_filed:
            self.fraud_results.append({
                'fraud_type': 'FAKE_INVOICE_FRAUD',
                'gstin': gstin,
                'severity': 'HIGH',
                'description': f'Company issued {len(issued_invoices)} invoices but did not file GSTR1',
                'evidence': {
                    'invoices_issued': len(issued_invoices),
                    'total_tax': total_invoice_tax,
                    'gstr1_filed': False
                },
                'involved_entities': [gstin] + [inv['invoice_id'] for inv in issued_invoices]
            })
        elif total_invoice_tax > 0 and abs(total_invoice_tax - gstr1_tax) / total_invoice_tax > 0.2:
            self.fraud_results.append({
                'fraud_type': 'FAKE_INVOICE_FRAUD',
                'gstin': gstin,
                'severity': 'MEDIUM',
                'description': f'Mismatch between issued invoices and GSTR1: {abs(total_invoice_tax - gstr1_tax):.2f}',
                'evidence': {
                    'invoices_issued': len(issued_invoices),
                    'invoice_tax': total_invoice_tax,
                    'gstr1_tax': gstr1_tax,
                    'mismatch': abs(total_invoice_tax - gstr1_tax)
                },
                'involved_entities': [gstin] + [inv['invoice_id'] for inv in issued_invoices]
            })
    
    def _detect_itc_without_payment(self, gstin: str):
        """
        Detect ITC claimed without tax payment (timeline-aware):
        
        If supplier tax is unpaid:
          - If current_date <= due_date → PENDING_COMPLIANCE (LOW risk)
          - If current_date > due_date  → ITC_DEFAULT_AFTER_DUE_DATE (HIGH risk)
        """
        # Get all invoices where this company claimed ITC
        claimed_itc_invoices = []
        for successor in self.graph.successors(gstin):
            edge_data = self.graph.edges[gstin, successor]
            if edge_data.get('edge_type') == 'CLAIMED_ITC':
                claimed_itc_invoices.append({
                    'invoice_id': successor,
                    'itc_amount': edge_data.get('itc_amount', 0)
                })
        
        if not claimed_itc_invoices:
            return
        
        pending_claims = []   # Within filing window
        defaulted_claims = [] # Past filing deadline
        
        for claim in claimed_itc_invoices:
            invoice_id = claim['invoice_id']
            
            # Find the issuer of this invoice
            issuer = None
            for pred in self.graph.predecessors(invoice_id):
                edge_data = self.graph.edges[pred, invoice_id]
                if edge_data.get('edge_type') == 'ISSUED':
                    issuer = pred
                    break
            
            if not issuer:
                continue
            
            # Check if issuer paid tax (has PAID_TAX edge)
            tax_paid = False
            for successor in self.graph.successors(issuer):
                edge_data = self.graph.edges[issuer, successor]
                if edge_data.get('edge_type') == 'PAID_TAX':
                    tax_paid = True
                    break
            
            if tax_paid:
                continue
            
            # Supplier has NOT paid tax — check GSTR3B filing deadline
            supplier_due_date = self._get_supplier_gstr3b_due_date(issuer)
            
            claim_detail = {
                'invoice_id': invoice_id,
                'issuer': issuer,
                'itc_amount': claim['itc_amount'],
                'supplier_due_date': supplier_due_date.isoformat() if supplier_due_date else None,
                'current_system_date': self.current_date.isoformat()
            }
            
            if supplier_due_date and self.current_date <= supplier_due_date:
                # Filing window still open
                pending_claims.append(claim_detail)
            else:
                # Past deadline or no GSTR3B found at all
                defaulted_claims.append(claim_detail)
        
        # Emit PENDING_COMPLIANCE results
        if pending_claims:
            total_pending_itc = sum(c['itc_amount'] for c in pending_claims)
            self.fraud_results.append({
                'fraud_type': 'PENDING_COMPLIANCE',
                'gstin': gstin,
                'severity': 'MEDIUM',
                'risk_level': 'LOW',
                'description': f'Supplier tax payment still within filing window for ITC of {total_pending_itc:.2f}',
                'explanation': 'Supplier tax payment still within filing window',
                'provisional': True,
                'evidence': {
                    'pending_claims': len(pending_claims),
                    'total_itc': total_pending_itc,
                    'suppliers': [c['issuer'] for c in pending_claims],
                    'claims_detail': pending_claims
                },
                'involved_entities': (
                    [gstin]
                    + [c['invoice_id'] for c in pending_claims]
                    + [c['issuer'] for c in pending_claims]
                )
            })
        
        # Emit ITC_DEFAULT_AFTER_DUE_DATE results
        if defaulted_claims:
            total_defaulted_itc = sum(c['itc_amount'] for c in defaulted_claims)
            self.fraud_results.append({
                'fraud_type': 'ITC_DEFAULT_AFTER_DUE_DATE',
                'gstin': gstin,
                'severity': 'HIGH',
                'risk_level': 'HIGH',
                'description': f'Supplier failed to pay tax after filing deadline for ITC of {total_defaulted_itc:.2f}',
                'explanation': 'Supplier failed to pay tax after filing deadline',
                'provisional': False,
                'evidence': {
                    'defaulted_claims': len(defaulted_claims),
                    'total_itc': total_defaulted_itc,
                    'suppliers': [c['issuer'] for c in defaulted_claims],
                    'claims_detail': defaulted_claims
                },
                'involved_entities': (
                    [gstin]
                    + [c['invoice_id'] for c in defaulted_claims]
                    + [c['issuer'] for c in defaulted_claims]
                )
            })
    
    def _get_supplier_gstr3b_due_date(self, issuer: str) -> Optional[date]:
        """
        Find the latest GSTR3B return_due_date for a supplier.
        Returns None if no GSTR3B return node is found.
        """
        latest_due = None
        for successor in self.graph.successors(issuer):
            node_data = self.graph.nodes[successor]
            if (node_data.get('node_type') == 'return'
                    and node_data.get('return_type') == 'GSTR3B'):
                due_str = node_data.get('return_due_date', '')
                if due_str:
                    try:
                        due_dt = datetime.strptime(due_str, '%Y-%m-%d').date()
                        if latest_due is None or due_dt > latest_due:
                            latest_due = due_dt
                    except ValueError:
                        pass
        return latest_due
    
    def _detect_circular_trading(self):
        """
        Detect circular trading scam:
        Find cycles in the transaction graph where companies trade in a loop
        """
        # Build a simplified graph with only company-to-company edges
        company_graph = nx.DiGraph()
        
        for edge in self.graph.edges(data=True):
            source, target, data = edge
            source_type = self.graph.nodes[source].get('node_type')
            target_type = self.graph.nodes[target].get('node_type')
            
            # If edge goes through an invoice, connect companies directly
            if source_type == 'company' and target_type == 'invoice':
                # Find who claimed ITC on this invoice
                for recipient in self.graph.successors(target):
                    recipient_edge = self.graph.edges[recipient, target]
                    if recipient_edge.get('edge_type') == 'CLAIMED_ITC':
                        if self.graph.nodes[recipient].get('node_type') == 'company':
                            company_graph.add_edge(source, recipient, invoice=target)
        
        # Find all cycles
        try:
            cycles = list(nx.simple_cycles(company_graph))
        except:
            cycles = []
        
        # Report cycles with 3 or more companies
        for cycle in cycles:
            if len(cycle) >= 3:
                # Calculate total value in cycle
                cycle_value = 0
                invoices_in_cycle = []
                for i in range(len(cycle)):
                    source = cycle[i]
                    target = cycle[(i + 1) % len(cycle)]
                    if company_graph.has_edge(source, target):
                        invoice = company_graph.edges[source, target].get('invoice')
                        if invoice:
                            invoices_in_cycle.append(invoice)
                            invoice_data = self.graph.nodes[invoice]
                            cycle_value += invoice_data.get('amount', 0)
                
                self.fraud_results.append({
                    'fraud_type': 'CIRCULAR_TRADING',
                    'gstin': cycle[0],  # Primary company in cycle
                    'severity': 'HIGH',
                    'description': f'Circular trading detected involving {len(cycle)} companies with total value {cycle_value:.2f}',
                    'evidence': {
                        'cycle_length': len(cycle),
                        'companies_in_cycle': cycle,
                        'total_value': cycle_value,
                        'invoices': invoices_in_cycle
                    },
                    'involved_entities': cycle + invoices_in_cycle
                })
    
    def _detect_missing_trader(self, gstin: str):
        """
        Detect missing trader fraud:
        Company receives invoices, claims ITC, but disappears without paying tax
        """
        company_data = self.graph.nodes[gstin]
        
        # Check if company status is inactive or cancelled
        if company_data.get('status') not in ['inactive', 'cancelled', 'suspended']:
            return
        
        # Check if company claimed ITC
        total_itc = 0
        itc_invoices = []
        for successor in self.graph.successors(gstin):
            edge_data = self.graph.edges[gstin, successor]
            if edge_data.get('edge_type') == 'CLAIMED_ITC':
                total_itc += edge_data.get('itc_amount', 0)
                itc_invoices.append(successor)
        
        # Check if company paid tax
        tax_paid = 0
        for successor in self.graph.successors(gstin):
            edge_data = self.graph.edges[gstin, successor]
            if edge_data.get('edge_type') == 'PAID_TAX':
                tax_paid += edge_data.get('amount', 0)
        
        # Fraud if claimed ITC but paid little/no tax and now inactive
        if total_itc > 1000 and tax_paid < total_itc * 0.1:
            self.fraud_results.append({
                'fraud_type': 'MISSING_TRADER',
                'gstin': gstin,
                'severity': 'HIGH',
                'description': f'Company claimed ITC of {total_itc:.2f} but paid only {tax_paid:.2f} before becoming {company_data.get("status")}',
                'evidence': {
                    'status': company_data.get('status'),
                    'itc_claimed': total_itc,
                    'tax_paid': tax_paid,
                    'invoices': len(itc_invoices)
                },
                'involved_entities': [gstin] + itc_invoices
            })
    
    def _detect_gstin_misuse(self, gstin: str):
        """
        Detect GSTIN misuse:
        Unusual patterns like excessive invoices, high-value transactions with no history
        """
        # Count invoices issued
        invoices_issued = 0
        total_issued_value = 0
        for successor in self.graph.successors(gstin):
            edge_data = self.graph.edges[gstin, successor]
            if edge_data.get('edge_type') == 'ISSUED':
                invoices_issued += 1
                total_issued_value += edge_data.get('amount', 0)
        
        # Check for suspicious patterns
        # Pattern 1: Too many invoices in short period (> 100)
        if invoices_issued > 100:
            self.fraud_results.append({
                'fraud_type': 'GSTIN_MISUSE',
                'gstin': gstin,
                'severity': 'MEDIUM',
                'description': f'Excessive invoice generation: {invoices_issued} invoices issued',
                'evidence': {
                    'invoices_issued': invoices_issued,
                    'total_value': total_issued_value,
                    'pattern': 'excessive_invoices'
                },
                'involved_entities': [gstin]
            })
        
        # Pattern 2: High average invoice value (> 1000000)
        if invoices_issued > 0:
            avg_value = total_issued_value / invoices_issued
            if avg_value > 1000000:
                self.fraud_results.append({
                    'fraud_type': 'GSTIN_MISUSE',
                    'gstin': gstin,
                    'severity': 'MEDIUM',
                    'description': f'Unusually high average invoice value: {avg_value:.2f}',
                    'evidence': {
                        'invoices_issued': invoices_issued,
                        'total_value': total_issued_value,
                        'average_value': avg_value,
                        'pattern': 'high_value_transactions'
                    },
                    'involved_entities': [gstin]
                })
