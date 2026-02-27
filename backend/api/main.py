"""
FastAPI Application for GST Fraud Detection System
Provides REST API endpoints for fraud detection and risk analysis
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any, List, Optional
import sys
import os

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from graph_engine.graph_builder import GraphBuilder
from fraud_rules.fraud_detector import FraudDetector
from risk_scoring.risk_scorer import RiskScorer
from risk_scoring.audit_generator import AuditGenerator

app = FastAPI(title="GST Fraud Detection API", version="1.0.0")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global state
graph_builder = GraphBuilder()
current_graph = None
fraud_results = []
risk_scorer = RiskScorer()
audit_generator = None


class IngestDataRequest(BaseModel):
    """Request model for data ingestion"""
    companies: List[Dict[str, Any]]
    invoices: List[Dict[str, Any]]
    returns: List[Dict[str, Any]]


class DetectFraudResponse(BaseModel):
    """Response model for fraud detection"""
    status: str
    frauds_detected: int
    high_risk_companies: int
    fraud_summary: Dict[str, Any]


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "GST Fraud Detection API",
        "version": "1.0.0",
        "endpoints": [
            "/ingest-data",
            "/detect-fraud",
            "/company-risk/{gstin}",
            "/invoice-audit/{invoice_id}",
            "/fraud-statistics"
        ]
    }


@app.post("/ingest-data")
async def ingest_data(data: IngestDataRequest):
    """
    Ingest GST data and build knowledge graph
    
    Args:
        data: Companies, invoices, and returns data
        
    Returns:
        Status message with graph statistics
    """
    global current_graph, fraud_results, audit_generator
    
    try:
        # Build graph from input data
        data_dict = {
            'companies': data.companies,
            'invoices': data.invoices,
            'returns': data.returns
        }
        
        current_graph = graph_builder.build_graph(data_dict)
        
        # Reset fraud results
        fraud_results = []
        
        # Get graph statistics
        num_companies = sum(1 for n, d in current_graph.nodes(data=True) if d.get('node_type') == 'company')
        num_invoices = sum(1 for n, d in current_graph.nodes(data=True) if d.get('node_type') == 'invoice')
        num_returns = sum(1 for n, d in current_graph.nodes(data=True) if d.get('node_type') == 'return')
        
        return {
            "status": "success",
            "message": "Data ingested successfully",
            "graph_statistics": {
                "total_nodes": current_graph.number_of_nodes(),
                "total_edges": current_graph.number_of_edges(),
                "companies": num_companies,
                "invoices": num_invoices,
                "returns": num_returns
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error ingesting data: {str(e)}")


@app.post("/detect-fraud")
async def detect_fraud(
    current_system_date: Optional[str] = Query(
        None,
        description="Override system date for filing deadline checks (YYYY-MM-DD). Defaults to today.",
        regex=r"^\d{4}-\d{2}-\d{2}$"
    )
):
    """
    Run fraud detection analysis on ingested data.
    
    Optionally pass `current_system_date` (YYYY-MM-DD) to simulate a specific
    point in time for filing deadline awareness.
    
    Returns:
        Fraud detection results, risk scores, and escalation levels
    """
    global current_graph, fraud_results, risk_scorer, audit_generator
    
    if current_graph is None:
        raise HTTPException(status_code=400, detail="No data ingested. Please call /ingest-data first.")
    
    try:
        # Run fraud detection with timeline awareness
        detector = FraudDetector(current_graph, current_system_date=current_system_date)
        fraud_results = detector.detect_all_frauds()
        compliance_scores = detector.get_compliance_scores()
        
        # Calculate risk scores with compliance adjustment
        risk_scores = risk_scorer.calculate_risk_scores(fraud_results, compliance_scores=compliance_scores)
        
        # Initialize audit generator with timeline context
        audit_generator = AuditGenerator(
            current_graph, fraud_results, risk_scores,
            current_system_date=current_system_date
        )
        
        # Get statistics
        stats = risk_scorer.get_fraud_statistics()
        high_risk_companies = risk_scorer.get_high_risk_companies(limit=10)
        
        return {
            "status": "success",
            "current_system_date": current_system_date or detector.current_date.isoformat(),
            "frauds_detected": len(fraud_results),
            "high_risk_companies": stats['risk_distribution']['HIGH'],
            "fraud_summary": stats,
            "top_risk_companies": high_risk_companies
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error detecting fraud: {str(e)}")


@app.get("/company-risk/{gstin}")
async def get_company_risk(gstin: str):
    """
    Get risk profile for a specific company
    
    Args:
        gstin: Company GSTIN
        
    Returns:
        Detailed risk profile and audit report
    """
    global risk_scorer, audit_generator
    
    if current_graph is None:
        raise HTTPException(status_code=400, detail="No data ingested. Please call /ingest-data first.")
    
    if audit_generator is None:
        raise HTTPException(status_code=400, detail="No fraud detection run. Please call /detect-fraud first.")
    
    try:
        # Get risk profile
        risk_profile = risk_scorer.get_company_risk(gstin)
        
        # Generate audit report
        audit_report = audit_generator.generate_company_audit(gstin)
        
        return {
            "status": "success",
            "risk_profile": risk_profile,
            "audit_report": audit_report
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving company risk: {str(e)}")


@app.get("/invoice-audit/{invoice_id}")
async def get_invoice_audit(invoice_id: str):
    """
    Get audit trail for a specific invoice
    
    Args:
        invoice_id: Invoice ID
        
    Returns:
        Detailed invoice audit trail
    """
    global audit_generator
    
    if current_graph is None:
        raise HTTPException(status_code=400, detail="No data ingested. Please call /ingest-data first.")
    
    if audit_generator is None:
        raise HTTPException(status_code=400, detail="No fraud detection run. Please call /detect-fraud first.")
    
    try:
        audit_trail = audit_generator.generate_invoice_audit(invoice_id)
        
        if 'error' in audit_trail:
            raise HTTPException(status_code=404, detail=audit_trail['error'])
        
        return {
            "status": "success",
            "audit_trail": audit_trail
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving invoice audit: {str(e)}")


@app.get("/fraud-statistics")
async def get_fraud_statistics():
    """
    Get overall fraud statistics
    
    Returns:
        Fraud statistics and distribution
    """
    global risk_scorer
    
    if not fraud_results:
        raise HTTPException(status_code=400, detail="No fraud detection run. Please call /detect-fraud first.")
    
    try:
        stats = risk_scorer.get_fraud_statistics()
        high_risk_companies = risk_scorer.get_high_risk_companies(limit=20)
        
        return {
            "status": "success",
            "statistics": stats,
            "high_risk_companies": high_risk_companies,
            "all_frauds": fraud_results
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving statistics: {str(e)}")


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "graph_loaded": current_graph is not None,
        "frauds_detected": len(fraud_results)
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
