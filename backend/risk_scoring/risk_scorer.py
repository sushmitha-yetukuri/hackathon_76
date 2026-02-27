"""
Risk Scoring Module
Calculates risk scores for companies based on detected frauds
"""

from typing import List, Dict, Any


class RiskScorer:
    """Calculates and categorizes risk scores for companies"""
    
    # Fraud severity weights
    SEVERITY_WEIGHTS = {
        'HIGH': 10,
        'MEDIUM': 5,
        'LOW': 2
    }
    
    # Fraud type weights
    FRAUD_TYPE_WEIGHTS = {
        'FAKE_INVOICE_FRAUD': 1.5,
        'ITC_WITHOUT_PAYMENT': 2.0,
        'CIRCULAR_TRADING': 2.5,
        'MISSING_TRADER': 2.0,
        'GSTIN_MISUSE': 1.0
    }
    
    def __init__(self):
        self.company_risks = {}
    
    def calculate_risk_scores(self, fraud_results: List[Dict[str, Any]]) -> Dict[str, Dict[str, Any]]:
        """
        Calculate risk scores for all companies based on fraud detections
        
        Args:
            fraud_results: List of detected frauds
            
        Returns:
            Dictionary mapping GSTIN to risk profile
        """
        self.company_risks = {}
        
        # Group frauds by company
        company_frauds = {}
        for fraud in fraud_results:
            gstin = fraud['gstin']
            if gstin not in company_frauds:
                company_frauds[gstin] = []
            company_frauds[gstin].append(fraud)
        
        # Calculate risk score for each company
        for gstin, frauds in company_frauds.items():
            risk_score = 0
            fraud_types = []
            explanations = []
            
            for fraud in frauds:
                # Calculate weighted score
                severity_weight = self.SEVERITY_WEIGHTS.get(fraud['severity'], 1)
                fraud_type_weight = self.FRAUD_TYPE_WEIGHTS.get(fraud['fraud_type'], 1)
                fraud_score = severity_weight * fraud_type_weight
                risk_score += fraud_score
                
                # Collect fraud types and explanations
                if fraud['fraud_type'] not in fraud_types:
                    fraud_types.append(fraud['fraud_type'])
                explanations.append({
                    'fraud_type': fraud['fraud_type'],
                    'severity': fraud['severity'],
                    'description': fraud['description'],
                    'score_contribution': fraud_score
                })
            
            # Categorize risk level
            if risk_score >= 30:
                risk_level = 'HIGH'
            elif risk_score >= 15:
                risk_level = 'MEDIUM'
            else:
                risk_level = 'LOW'
            
            self.company_risks[gstin] = {
                'gstin': gstin,
                'risk_score': round(risk_score, 2),
                'risk_level': risk_level,
                'fraud_count': len(frauds),
                'fraud_types': fraud_types,
                'explanations': explanations,
                'frauds': frauds
            }
        
        return self.company_risks
    
    def get_company_risk(self, gstin: str) -> Dict[str, Any]:
        """Get risk profile for a specific company"""
        return self.company_risks.get(gstin, {
            'gstin': gstin,
            'risk_score': 0,
            'risk_level': 'LOW',
            'fraud_count': 0,
            'fraud_types': [],
            'explanations': [],
            'frauds': []
        })
    
    def get_high_risk_companies(self, limit: int = 10) -> List[Dict[str, Any]]:
        """Get top high-risk companies sorted by risk score"""
        sorted_companies = sorted(
            self.company_risks.values(),
            key=lambda x: x['risk_score'],
            reverse=True
        )
        return sorted_companies[:limit]
    
    def get_fraud_statistics(self) -> Dict[str, Any]:
        """Get overall fraud statistics"""
        total_companies = len(self.company_risks)
        total_frauds = sum(c['fraud_count'] for c in self.company_risks.values())
        
        # Count by risk level
        risk_distribution = {'HIGH': 0, 'MEDIUM': 0, 'LOW': 0}
        for company in self.company_risks.values():
            risk_distribution[company['risk_level']] += 1
        
        # Count by fraud type
        fraud_type_counts = {}
        for company in self.company_risks.values():
            for fraud_type in company['fraud_types']:
                fraud_type_counts[fraud_type] = fraud_type_counts.get(fraud_type, 0) + 1
        
        return {
            'total_companies_at_risk': total_companies,
            'total_frauds_detected': total_frauds,
            'risk_distribution': risk_distribution,
            'fraud_type_distribution': fraud_type_counts
        }
