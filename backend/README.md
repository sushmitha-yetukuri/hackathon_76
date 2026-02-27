# Welcome to Your Miaoda Project
Miaoda Application Link URL
    URL:https://medo.dev/projects/app-9x0of61mjcht

# GST Fraud Detection Backend

## Overview
Python FastAPI backend for GST fraud detection using NetworkX knowledge graphs.

## Installation

```bash
pip install -r requirements.txt
```

## Running the Server

```bash
cd backend/api
python main.py
```

The API will be available at `http://localhost:8000`

## API Documentation

Interactive API docs available at: `http://localhost:8000/docs`

## API Endpoints

### POST /ingest-data
Ingest GST data and build knowledge graph

**Request Body:**
```json
{
  "companies": [...],
  "invoices": [...],
  "returns": [...]
}
```

### POST /detect-fraud
Run fraud detection analysis

**Response:**
```json
{
  "status": "success",
  "frauds_detected": 15,
  "high_risk_companies": 5,
  "fraud_summary": {...}
}
```

### GET /company-risk/{gstin}
Get risk profile for specific company

### GET /invoice-audit/{invoice_id}
Get audit trail for specific invoice

### GET /fraud-statistics
Get overall fraud statistics

## Mock Data

Sample dataset available in `mock_data.json` with:
- 10 companies
- 12 invoices
- 14 returns

Includes examples of all 5 fraud types:
1. Fake Invoice Fraud
2. ITC Without Payment
3. Circular Trading
4. Missing Trader
5. GSTIN Misuse

## Architecture

```
backend/
├── graph_engine/
│   └── graph_builder.py      # NetworkX graph construction
├── fraud_rules/
│   └── fraud_detector.py     # Fraud detection algorithms
├── risk_scoring/
│   ├── risk_scorer.py        # Risk calculation
│   └── audit_generator.py    # Audit report generation
└── api/
    └── main.py               # FastAPI application
```

## Fraud Detection Rules

1. **Fake Invoice Fraud**: Detects companies issuing invoices without filing GSTR1
2. **ITC Without Payment**: Identifies ITC claims from suppliers who didn't pay tax
3. **Circular Trading**: Finds cycles in transaction graph
4. **Missing Trader**: Detects inactive companies with unpaid tax liabilities
5. **GSTIN Misuse**: Identifies unusual transaction patterns
