"""
Explainable Audit Generator
Generates human-readable audit reports with timeline and compliance context
"""

from typing import Dict, Any, List, Optional
from datetime import datetime


class AuditGenerator:
    """Generates explainable audit reports for fraud investigations"""
    
    def __init__(
        self,
        graph,
        fraud_results: List[Dict[str, Any]],
        risk_scores: Dict[str, Dict[str, Any]],
        current_system_date: Optional[str] = None
    ):
        self.graph = graph
        self.fraud_results = fraud_results
        self.risk_scores = risk_scores
        self.current_system_date = current_system_date or datetime.now().strftime('%Y-%m-%d')
    
    def generate_company_audit(self, gstin: str) -> Dict[str, Any]:
        """
        Generate comprehensive audit report for a company
        
        Args:
            gstin: Company GSTIN
            
        Returns:
            Detailed audit report
        """
        if gstin not in self.graph.nodes:
            return {'error': 'Company not found'}
        
        company_data = self.graph.nodes[gstin]
        risk_profile = self.risk_scores.get(gstin, {})
        
        # Get company's frauds
        company_frauds = [f for f in self.fraud_results if f['gstin'] == gstin]
        
        # Get transaction summary
        transaction_summary = self._get_transaction_summary(gstin)
        
        # Get related entities
        related_entities = self._get_related_entities(gstin)
        
        # Generate recommendations
        recommendations = self._generate_recommendations(company_frauds)
        
        return {
            'gstin': gstin,
            'company_name': company_data.get('name', 'Unknown'),
            'status': company_data.get('status', 'active'),
            'audit_date': datetime.now().isoformat(),
            'current_system_date': self.current_system_date,
            'compliance_score': company_data.get('compliance_score', 100),
            'risk_profile': risk_profile,
            'escalation_level': risk_profile.get('escalation_level', 'VALID'),
            'fraud_summary': {
                'total_frauds': len(company_frauds),
                'fraud_types': list(set(f['fraud_type'] for f in company_frauds)),
                'highest_severity': self._get_highest_severity(company_frauds),
                'has_provisional': any(f.get('provisional', False) for f in company_frauds),
                'has_final': any(not f.get('provisional', True) for f in company_frauds)
            },
            'detailed_findings': self._format_detailed_findings(company_frauds),
            'transaction_summary': transaction_summary,
            'related_entities': related_entities,
            'recommendations': recommendations
        }
    
    def generate_invoice_audit(self, invoice_id: str) -> Dict[str, Any]:
        """
        Generate audit trail for a specific invoice
        
        Args:
            invoice_id: Invoice ID
            
        Returns:
            Invoice audit trail
        """
        if invoice_id not in self.graph.nodes:
            return {'error': 'Invoice not found'}
        
        invoice_data = self.graph.nodes[invoice_id]
        
        # Find issuer and recipient
        issuer = None
        recipient = None
        
        for pred in self.graph.predecessors(invoice_id):
            edge_data = self.graph.edges[pred, invoice_id]
            if edge_data.get('edge_type') == 'ISSUED':
                issuer = pred
            elif edge_data.get('edge_type') == 'CLAIMED_ITC':
                recipient = pred
        
        # Check if invoice is involved in any fraud
        related_frauds = [
            f for f in self.fraud_results 
            if invoice_id in f.get('involved_entities', [])
        ]
        
        # Check if issuer paid tax
        issuer_paid_tax = False
        if issuer:
            for successor in self.graph.successors(issuer):
                edge_data = self.graph.edges[issuer, successor]
                if edge_data.get('edge_type') == 'PAID_TAX':
                    issuer_paid_tax = True
                    break
        
        return {
            'invoice_id': invoice_id,
            'invoice_type': invoice_data.get('invoice_type', 'B2B'),
            'amount': invoice_data.get('amount', 0),
            'tax_amount': invoice_data.get('tax_amount', 0),
            'date': invoice_data.get('date', ''),
            'issuer': {
                'gstin': issuer,
                'name': self.graph.nodes[issuer].get('name', 'Unknown') if issuer else None,
                'tax_paid': issuer_paid_tax
            },
            'recipient': {
                'gstin': recipient,
                'name': self.graph.nodes[recipient].get('name', 'Unknown') if recipient else None
            },
            'fraud_flags': len(related_frauds) > 0,
            'related_frauds': [
                {
                    'fraud_type': f['fraud_type'],
                    'severity': f['severity'],
                    'description': f['description']
                }
                for f in related_frauds
            ],
            'audit_trail': self._generate_invoice_trail(invoice_id, issuer, recipient)
        }
    
    def _get_transaction_summary(self, gstin: str) -> Dict[str, Any]:
        """Get summary of company's transactions"""
        invoices_issued = 0
        invoices_received = 0
        total_issued_value = 0
        total_received_value = 0
        total_itc_claimed = 0
        total_tax_paid = 0
        
        for successor in self.graph.successors(gstin):
            edge_data = self.graph.edges[gstin, successor]
            edge_type = edge_data.get('edge_type')
            
            if edge_type == 'ISSUED':
                invoices_issued += 1
                total_issued_value += edge_data.get('amount', 0)
            elif edge_type == 'CLAIMED_ITC':
                invoices_received += 1
                total_itc_claimed += edge_data.get('itc_amount', 0)
            elif edge_type == 'PAID_TAX':
                total_tax_paid += edge_data.get('amount', 0)
        
        return {
            'invoices_issued': invoices_issued,
            'invoices_received': invoices_received,
            'total_issued_value': round(total_issued_value, 2),
            'total_itc_claimed': round(total_itc_claimed, 2),
            'total_tax_paid': round(total_tax_paid, 2),
            'net_tax_position': round(total_tax_paid - total_itc_claimed, 2)
        }
    
    def _get_related_entities(self, gstin: str) -> Dict[str, List[str]]:
        """Get entities related to this company"""
        suppliers = set()
        customers = set()
        
        # Find suppliers (companies that issued invoices to this company)
        for successor in self.graph.successors(gstin):
            if self.graph.nodes[successor].get('node_type') == 'invoice':
                for pred in self.graph.predecessors(successor):
                    edge_data = self.graph.edges[pred, successor]
                    if edge_data.get('edge_type') == 'ISSUED' and pred != gstin:
                        suppliers.add(pred)
        
        # Find customers (companies that received invoices from this company)
        for successor in self.graph.successors(gstin):
            edge_data = self.graph.edges[gstin, successor]
            if edge_data.get('edge_type') == 'ISSUED':
                invoice_id = successor
                for succ in self.graph.successors(invoice_id):
                    edge_data2 = self.graph.edges[succ, invoice_id]
                    if edge_data2.get('edge_type') == 'CLAIMED_ITC':
                        customers.add(succ)
        
        return {
            'suppliers': list(suppliers),
            'customers': list(customers),
            'total_suppliers': len(suppliers),
            'total_customers': len(customers)
        }
    
    def _format_detailed_findings(self, frauds: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Format fraud findings for audit report with timeline context"""
        findings = []
        for fraud in frauds:
            finding = {
                'fraud_type': fraud['fraud_type'],
                'severity': fraud['severity'],
                'description': fraud['description'],
                'evidence': fraud.get('evidence', {}),
                'rule_triggered': self._get_rule_description(fraud['fraud_type']),
                'current_system_date': self.current_system_date,
                'provisional': fraud.get('provisional', False),
                'case_status': 'PROVISIONAL' if fraud.get('provisional', False) else 'FINAL',
                'explanation': fraud.get('explanation', ''),
                'risk_level': fraud.get('risk_level', fraud['severity'])
            }
            
            # Add filing deadline from evidence if available
            claims_detail = fraud.get('evidence', {}).get('claims_detail', [])
            if claims_detail:
                due_dates = [c.get('supplier_due_date') for c in claims_detail if c.get('supplier_due_date')]
                if due_dates:
                    finding['filing_deadline'] = due_dates[0]  # Primary deadline
            
            findings.append(finding)
        return findings
    
    def _get_rule_description(self, fraud_type: str) -> str:
        """Get human-readable description of detection rule"""
        rules = {
            'FAKE_INVOICE_FRAUD': 'Rule: Company issued invoices but failed to file GSTR1 or filed with significant mismatches',
            'ITC_WITHOUT_PAYMENT': 'Rule: Company claimed Input Tax Credit from suppliers who did not pay tax to the government',
            'PENDING_COMPLIANCE': 'Rule: Supplier tax payment is pending but within the GSTR3B filing window — provisional flag',
            'ITC_DEFAULT_AFTER_DUE_DATE': 'Rule: Supplier failed to pay tax after the GSTR3B filing deadline — confirmed default',
            'CIRCULAR_TRADING': 'Rule: Detected circular transaction pattern where companies trade in a loop to inflate turnover',
            'MISSING_TRADER': 'Rule: Company claimed ITC but disappeared without paying tax (inactive/cancelled status)',
            'GSTIN_MISUSE': 'Rule: Detected unusual transaction patterns indicating potential GSTIN misuse'
        }
        return rules.get(fraud_type, 'Unknown rule')
    
    def _generate_recommendations(self, frauds: List[Dict[str, Any]]) -> List[str]:
        """Generate action recommendations based on frauds"""
        recommendations = []
        fraud_types = set(f['fraud_type'] for f in frauds)
        
        if 'FAKE_INVOICE_FRAUD' in fraud_types:
            recommendations.append('Verify all issued invoices against GSTR1 filings')
            recommendations.append('Request supporting documents for all transactions')
        
        if 'ITC_WITHOUT_PAYMENT' in fraud_types:
            recommendations.append('Verify supplier tax payment status before allowing ITC claims')
            recommendations.append('Cross-check with supplier GSTR3B filings')
        
        if 'PENDING_COMPLIANCE' in fraud_types:
            recommendations.append('Monitor supplier GSTR3B filing — payment still within deadline')
            recommendations.append('Re-evaluate after filing deadline passes')
        
        if 'ITC_DEFAULT_AFTER_DUE_DATE' in fraud_types:
            recommendations.append('Reverse or block ITC claims linked to defaulting suppliers')
            recommendations.append('Initiate supplier investigation for non-payment post-deadline')
        
        if 'CIRCULAR_TRADING' in fraud_types:
            recommendations.append('Investigate all parties in the circular trading chain')
            recommendations.append('Verify genuine business purpose of transactions')
        
        if 'MISSING_TRADER' in fraud_types:
            recommendations.append('Immediate investigation required - company may have absconded')
            recommendations.append('Recover outstanding tax liabilities')
        
        if 'GSTIN_MISUSE' in fraud_types:
            recommendations.append('Verify business legitimacy and transaction authenticity')
            recommendations.append('Monitor for continued suspicious patterns')
        
        if not recommendations:
            recommendations.append('Continue monitoring for suspicious activities')
        
        return recommendations
    
    def _get_highest_severity(self, frauds: List[Dict[str, Any]]) -> str:
        """Get highest severity level from frauds"""
        if not frauds:
            return 'NONE'
        severities = [f['severity'] for f in frauds]
        if 'HIGH' in severities:
            return 'HIGH'
        elif 'MEDIUM' in severities:
            return 'MEDIUM'
        return 'LOW'
    
    def _generate_invoice_trail(self, invoice_id: str, issuer: str, recipient: str) -> List[Dict[str, str]]:
        """Generate chronological audit trail for invoice"""
        trail = []
        
        invoice_data = self.graph.nodes[invoice_id]
        
        trail.append({
            'step': 1,
            'action': 'Invoice Issued',
            'entity': issuer,
            'details': f'Invoice {invoice_id} issued for amount {invoice_data.get("amount", 0)} with tax {invoice_data.get("tax_amount", 0)}'
        })
        
        if recipient:
            trail.append({
                'step': 2,
                'action': 'ITC Claimed',
                'entity': recipient,
                'details': f'Recipient claimed ITC of {invoice_data.get("tax_amount", 0)}'
            })
        
        # Check if issuer filed GSTR1
        gstr1_filed = False
        for successor in self.graph.successors(issuer):
            edge_data = self.graph.edges[issuer, successor]
            if edge_data.get('edge_type') == 'FILED_GSTR1':
                gstr1_filed = True
                trail.append({
                    'step': len(trail) + 1,
                    'action': 'GSTR1 Filed',
                    'entity': issuer,
                    'details': 'Issuer filed GSTR1 return'
                })
                break
        
        if not gstr1_filed:
            trail.append({
                'step': len(trail) + 1,
                'action': 'GSTR1 Not Filed',
                'entity': issuer,
                'details': '⚠️ Warning: Issuer has not filed GSTR1'
            })
        
        # Check if issuer paid tax
        tax_paid = False
        for successor in self.graph.successors(issuer):
            edge_data = self.graph.edges[issuer, successor]
            if edge_data.get('edge_type') == 'PAID_TAX':
                tax_paid = True
                trail.append({
                    'step': len(trail) + 1,
                    'action': 'Tax Paid',
                    'entity': issuer,
                    'details': f'Issuer paid tax of {edge_data.get("amount", 0)}'
                })
                break
        
        if not tax_paid:
            trail.append({
                'step': len(trail) + 1,
                'action': 'Tax Not Paid',
                'entity': issuer,
                'details': '⚠️ Warning: Issuer has not paid tax'
            })
        
        return trail
