"""
Risk Scoring Module
Calculates risk scores with progressive escalation levels and compliance adjustment
"""

from typing import List, Dict, Any, Optional


# Escalation level ordering (lowest → highest)
ESCALATION_LEVELS = ['VALID', 'PENDING', 'MONITOR', 'HIGH_RISK', 'CRITICAL']


class RiskScorer:
    """Calculates and categorizes risk scores for companies with escalation tiers"""
    
    # Fraud severity weights
    SEVERITY_WEIGHTS = {
        'HIGH': 10,
        'MEDIUM': 5,
        'LOW': 2
    }
    
    # Fraud type weights (includes new timeline-aware types)
    FRAUD_TYPE_WEIGHTS = {
        'FAKE_INVOICE_FRAUD': 1.5,
        'ITC_WITHOUT_PAYMENT': 2.0,
        'PENDING_COMPLIANCE': 0.8,
        'ITC_DEFAULT_AFTER_DUE_DATE': 2.2,
        'CIRCULAR_TRADING': 2.5,
        'MISSING_TRADER': 2.0,
        'GSTIN_MISUSE': 1.0
    }
    
    def __init__(self):
        self.company_risks = {}
        self.compliance_scores: Dict[str, int] = {}
    
    @staticmethod
    def _score_to_escalation(score: float) -> str:
        """Map numeric risk score to escalation level.
        
        0-10  → VALID
        10-20 → MONITOR
        20-35 → PENDING
        35-60 → HIGH_RISK
        60+   → CRITICAL
        """
        if score >= 60:
            return 'CRITICAL'
        elif score >= 35:
            return 'HIGH_RISK'
        elif score >= 20:
            return 'PENDING'
        elif score >= 10:
            return 'MONITOR'
        return 'VALID'
    
    @staticmethod
    def _shift_escalation(level: str, direction: int) -> str:
        """Shift an escalation level up (+1) or down (-1) by one tier."""
        idx = ESCALATION_LEVELS.index(level) if level in ESCALATION_LEVELS else 0
        new_idx = max(0, min(len(ESCALATION_LEVELS) - 1, idx + direction))
        return ESCALATION_LEVELS[new_idx]
    
    def calculate_risk_scores(
        self,
        fraud_results: List[Dict[str, Any]],
        compliance_scores: Optional[Dict[str, int]] = None
    ) -> Dict[str, Dict[str, Any]]:
        """
        Calculate risk scores for all companies based on fraud detections.
        
        Args:
            fraud_results: List of detected frauds
            compliance_scores: Optional dict of GSTIN → compliance score (0-100)
            
        Returns:
            Dictionary mapping GSTIN to risk profile
        """
        self.company_risks = {}
        self.compliance_scores = compliance_scores or {}
        
        # Group frauds by company
        company_frauds: Dict[str, list] = {}
        for fraud in fraud_results:
            gstin = fraud['gstin']
            if gstin not in company_frauds:
                company_frauds[gstin] = []
            company_frauds[gstin].append(fraud)
        
        # Calculate risk score for each company
        for gstin, frauds in company_frauds.items():
            risk_score = 0.0
            fraud_types = []
            explanations = []
            escalation_reasons = []
            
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
                    'score_contribution': round(fraud_score, 2)
                })
                escalation_reasons.append(fraud.get('explanation', fraud['description']))
            
            # Determine escalation level from raw score
            escalation_level = self._score_to_escalation(risk_score)
            
            # Apply compliance score adjustment
            comp_score = self.compliance_scores.get(gstin, 100)
            compliance_adjustment = None
            
            if comp_score > 80:
                original_level = escalation_level
                escalation_level = self._shift_escalation(escalation_level, -1)
                if escalation_level != original_level:
                    compliance_adjustment = f'Risk downgraded from {original_level} to {escalation_level} due to strong compliance history (score: {comp_score})'
                    escalation_reasons.append(compliance_adjustment)
            elif comp_score < 50:
                original_level = escalation_level
                escalation_level = self._shift_escalation(escalation_level, +1)
                if escalation_level != original_level:
                    compliance_adjustment = f'Risk upgraded from {original_level} to {escalation_level} due to poor compliance history (score: {comp_score})'
                    escalation_reasons.append(compliance_adjustment)
            
            # Map escalation level to legacy risk_level for backward compatibility
            if escalation_level in ('CRITICAL', 'HIGH_RISK'):
                risk_level = 'HIGH'
            elif escalation_level in ('PENDING', 'MONITOR'):
                risk_level = 'MEDIUM'
            else:
                risk_level = 'LOW'
            
            self.company_risks[gstin] = {
                'gstin': gstin,
                'risk_score': round(risk_score, 2),
                'risk_level': risk_level,
                'escalation_level': escalation_level,
                'compliance_score': comp_score,
                'compliance_adjustment': compliance_adjustment,
                'fraud_count': len(frauds),
                'fraud_types': fraud_types,
                'escalation_reasons': escalation_reasons,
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
            'escalation_level': 'VALID',
            'compliance_score': self.compliance_scores.get(gstin, 100),
            'compliance_adjustment': None,
            'fraud_count': 0,
            'fraud_types': [],
            'escalation_reasons': [],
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
        
        # Count by legacy risk level
        risk_distribution = {'HIGH': 0, 'MEDIUM': 0, 'LOW': 0}
        for company in self.company_risks.values():
            risk_distribution[company['risk_level']] += 1
        
        # Count by escalation level
        escalation_distribution = {lvl: 0 for lvl in ESCALATION_LEVELS}
        for company in self.company_risks.values():
            lvl = company.get('escalation_level', 'VALID')
            escalation_distribution[lvl] = escalation_distribution.get(lvl, 0) + 1
        
        # Count by fraud type
        fraud_type_counts = {}
        for company in self.company_risks.values():
            for fraud_type in company['fraud_types']:
                fraud_type_counts[fraud_type] = fraud_type_counts.get(fraud_type, 0) + 1
        
        return {
            'total_companies_at_risk': total_companies,
            'total_frauds_detected': total_frauds,
            'risk_distribution': risk_distribution,
            'escalation_distribution': escalation_distribution,
            'fraud_type_distribution': fraud_type_counts
        }
