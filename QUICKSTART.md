# GST Fraud Detection System - Quick Start Guide

## Overview
This system detects GST fraud using knowledge graph analysis with NetworkX and provides an interactive React dashboard for investigation.

## Quick Start (3 Steps)

### 1. Start the Backend Server

```bash
cd backend
pip install -r requirements.txt
cd api
python main.py
```

The API will start at `http://localhost:8000`

### 2. Access the Frontend

The frontend is already configured. Simply open the application in your browser.

### 3. Run Fraud Detection

1. Navigate to **Data Ingestion** page
2. Click **"Ingest Mock Data"** button
3. Click **"Run Fraud Detection"** button
4. Explore results in Dashboard, Fraud Alerts, and Company pages

## What You'll See

### Dashboard
- Total frauds detected
- High/Medium/Low risk company counts
- Fraud type distribution
- Top 10 high-risk companies

### Fraud Alerts
- All detected fraud cases
- Filter by severity (HIGH/MEDIUM/LOW)
- Filter by fraud type
- Search by GSTIN or description

### Company Detail
- Risk score and level
- Transaction summary
- Related suppliers and customers
- Detailed fraud findings
- Investigation recommendations

### Invoice Audit
- Invoice details
- Issuer and recipient information
- Tax payment verification
- Chronological audit trail
- Fraud flags and alerts

## Mock Data Highlights

The sample dataset includes real fraud scenarios:

1. **FakeInvoice Corp (22AABCU1111G1Z3)**
   - Issues invoices without filing GSTR1
   - Risk: HIGH

2. **Missing Trader Ltd (33AABCS1234D1Z1)**
   - Claimed ITC but disappeared (cancelled status)
   - Risk: HIGH

3. **Circular Trading Ring**
   - CircleOne → CircleTwo → CircleThree → CircleOne
   - Detected cycle in transaction graph
   - Risk: HIGH

4. **ITC Without Payment**
   - Companies claiming ITC from suppliers who didn't pay tax
   - Risk: HIGH

## API Endpoints

All endpoints are documented at `http://localhost:8000/docs`

**Key Endpoints:**
- `POST /ingest-data` - Load data into graph
- `POST /detect-fraud` - Run fraud detection
- `GET /company-risk/{gstin}` - Get company risk profile
- `GET /invoice-audit/{invoice_id}` - Get invoice audit trail
- `GET /fraud-statistics` - Get overall statistics

## Fraud Detection Rules

### 1. Fake Invoice Fraud
**Detection:** Company issues invoices but doesn't file GSTR1 or files with >20% mismatch

**Graph Pattern:**
```
Company --ISSUED--> Invoice
Company --NOT FILED--> GSTR1
```

### 2. ITC Without Payment
**Detection:** Company claims ITC from suppliers who haven't paid tax

**Graph Pattern:**
```
Supplier --ISSUED--> Invoice
Recipient --CLAIMED_ITC--> Invoice
Supplier --NO PAID_TAX--> (missing edge)
```

### 3. Circular Trading
**Detection:** Cycle detection in company-to-company transaction graph

**Graph Pattern:**
```
CompanyA --Invoice--> CompanyB --Invoice--> CompanyC --Invoice--> CompanyA
```

### 4. Missing Trader
**Detection:** Inactive/cancelled company with ITC claimed but minimal tax paid

**Graph Pattern:**
```
Company.status = "cancelled"
Company --CLAIMED_ITC--> (high amount)
Company --PAID_TAX--> (low/zero amount)
```

### 5. GSTIN Misuse
**Detection:** Unusual patterns like excessive invoices or high-value transactions

**Patterns:**
- More than 100 invoices issued
- Average invoice value > ₹1,000,000

## Risk Scoring

**Formula:** `Risk Score = Σ(Severity Weight × Fraud Type Weight)`

**Severity Weights:**
- HIGH: 10
- MEDIUM: 5
- LOW: 2

**Fraud Type Weights:**
- Circular Trading: 2.5
- ITC Without Payment: 2.0
- Missing Trader: 2.0
- Fake Invoice: 1.5
- GSTIN Misuse: 1.0

**Risk Levels:**
- HIGH: Score ≥ 30
- MEDIUM: Score ≥ 15
- LOW: Score < 15

## Troubleshooting

### Backend won't start
```bash
# Check Python version (need 3.8+)
python3 --version

# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
```

### Frontend can't connect to backend
- Ensure backend is running at `http://localhost:8000`
- Check browser console for CORS errors
- Verify API health: `curl http://localhost:8000/health`

### No data showing
1. Go to Data Ingestion page
2. Click "Ingest Mock Data"
3. Click "Run Fraud Detection"
4. Refresh Dashboard

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     React Frontend                          │
│  Dashboard | Fraud Alerts | Companies | Invoices | Ingest  │
└─────────────────────┬───────────────────────────────────────┘
                      │ REST API
                      ↓
┌─────────────────────────────────────────────────────────────┐
│                   FastAPI Backend                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ Graph Engine │  │ Fraud Rules  │  │ Risk Scoring │     │
│  │  (NetworkX)  │→ │  (5 types)   │→ │  (Weighted)  │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

## Next Steps

1. **Explore the Dashboard** - See overall fraud statistics
2. **Review Fraud Alerts** - Investigate specific fraud cases
3. **Drill into Companies** - View detailed risk profiles
4. **Check Invoice Audits** - Trace transaction flows
5. **Understand the Code** - Review backend fraud detection logic

## Production Considerations

For production deployment:
- Replace in-memory graph with Neo4j
- Add authentication and authorization
- Implement rate limiting
- Add data validation and sanitization
- Set up logging and monitoring
- Use environment variables for configuration
- Deploy backend with Gunicorn/Uvicorn workers
- Add database for persistent storage
- Implement caching for performance

## Support

- Backend API Docs: `http://localhost:8000/docs`
- Frontend: Check browser console for errors
- Backend: Check terminal output for errors

---

**Built with:** Python FastAPI, NetworkX, React, TypeScript, Tailwind CSS, shadcn/ui
