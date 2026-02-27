"""
Graph Engine Module - Constructs and manages the GST fraud detection graph
Uses NetworkX to build a directed graph with companies, invoices, and returns
"""

import networkx as nx
from typing import Dict, List, Any


class GraphBuilder:
    """Builds and manages the GST fraud detection knowledge graph"""
    
    def __init__(self):
        self.graph = nx.DiGraph()
    
    def build_graph(self, data: Dict[str, Any]) -> nx.DiGraph:
        """
        Construct graph from input data
        
        Args:
            data: Dictionary containing companies, invoices, and returns
            
        Returns:
            NetworkX directed graph
        """
        self.graph.clear()
        
        # Add company nodes
        for company in data.get('companies', []):
            self.graph.add_node(
                company['gstin'],
                node_type='company',
                name=company.get('name', ''),
                status=company.get('status', 'active'),
                compliance_score=100  # Initial score, adjusted by fraud detector
            )
        
        # Add invoice nodes and edges
        for invoice in data.get('invoices', []):
            invoice_id = invoice['invoice_id']
            self.graph.add_node(
                invoice_id,
                node_type='invoice',
                amount=invoice.get('amount', 0),
                tax_amount=invoice.get('tax_amount', 0),
                date=invoice.get('date', ''),
                invoice_type=invoice.get('invoice_type', 'B2B')
            )
            
            # Add ISSUED edge from issuer to invoice
            issuer = invoice.get('issuer_gstin')
            if issuer:
                self.graph.add_edge(
                    issuer,
                    invoice_id,
                    edge_type='ISSUED',
                    amount=invoice.get('amount', 0),
                    tax_amount=invoice.get('tax_amount', 0)
                )
            
            # Add CLAIMED_ITC edge from recipient to invoice
            recipient = invoice.get('recipient_gstin')
            if recipient:
                self.graph.add_edge(
                    recipient,
                    invoice_id,
                    edge_type='CLAIMED_ITC',
                    itc_amount=invoice.get('tax_amount', 0)
                )
        
        # Add return nodes and edges
        for return_data in data.get('returns', []):
            return_id = return_data['return_id']
            gstin = return_data['gstin']
            return_type = return_data['return_type']
            
            self.graph.add_node(
                return_id,
                node_type='return',
                return_type=return_type,
                filing_status=return_data.get('filing_status', 'filed'),
                period=return_data.get('period', ''),
                total_tax=return_data.get('total_tax', 0),
                itc_claimed=return_data.get('itc_claimed', 0),
                return_due_date=return_data.get('return_due_date', ''),
                filing_date=return_data.get('filing_date', '')
            )
            
            # Add filing edges
            if return_type == 'GSTR1':
                self.graph.add_edge(
                    gstin,
                    return_id,
                    edge_type='FILED_GSTR1',
                    total_tax=return_data.get('total_tax', 0)
                )
            elif return_type == 'GSTR3B':
                self.graph.add_edge(
                    gstin,
                    return_id,
                    edge_type='FILED_GSTR3B',
                    tax_paid=return_data.get('tax_paid', 0),
                    itc_claimed=return_data.get('itc_claimed', 0)
                )
                
                # Add PAID_TAX edge if tax was paid
                if return_data.get('tax_paid', 0) > 0:
                    self.graph.add_edge(
                        gstin,
                        return_id,
                        edge_type='PAID_TAX',
                        amount=return_data.get('tax_paid', 0)
                    )
        
        return self.graph
    
    def get_graph(self) -> nx.DiGraph:
        """Return the current graph"""
        return self.graph
    
    def get_company_neighbors(self, gstin: str) -> Dict[str, List[str]]:
        """Get all neighbors of a company node"""
        if gstin not in self.graph:
            return {}
        
        return {
            'successors': list(self.graph.successors(gstin)),
            'predecessors': list(self.graph.predecessors(gstin))
        }
    
    def get_node_attributes(self, node_id: str) -> Dict[str, Any]:
        """Get all attributes of a node"""
        if node_id not in self.graph:
            return {}
        return dict(self.graph.nodes[node_id])
    
    def get_edge_attributes(self, source: str, target: str) -> Dict[str, Any]:
        """Get all attributes of an edge"""
        if not self.graph.has_edge(source, target):
            return {}
        return dict(self.graph.edges[source, target])
