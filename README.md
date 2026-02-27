# Welcome to Your Miaoda Project
Miaoda Application Link URL
    URL:https://medo.dev/projects/app-9x0of61mjcht

# GST Fraud Detection System

A comprehensive Knowledge Graph-based GST fraud detection system that identifies fraudulent activities using graph algorithms and provides explainable audit reports.

## Features

### Fraud Detection Types
1. **Fake Invoice Fraud** - Detects companies issuing invoices without filing GSTR1
2. **ITC Without Payment** - Identifies ITC claims from suppliers who didn't pay tax
3. **Circular Trading** - Finds cycles in transaction graph
4. **Missing Trader** - Detects inactive companies with unpaid tax liabilities
5. **GSTIN Misuse** - Identifies unusual transaction patterns

### Key Capabilities
- ✅ Knowledge graph construction using NetworkX
- ✅ Multi-hop relationship detection
- ✅ Cycle detection for circular trading
- ✅ Risk scoring and categorization (HIGH/MEDIUM/LOW)
- ✅ Explainable audit reports
- ✅ Interactive dashboard with visualizations
- ✅ Company risk profiles
- ✅ Invoice audit trails

## Architecture

### Backend (Python FastAPI)
```
backend/
├── graph_engine/
│   └── graph_builder.py      # NetworkX graph construction
├── fraud_rules/
│   └── fraud_detector.py     # Fraud detection algorithms
├── risk_scoring/
│   ├── risk_scorer.py        # Risk calculation
│   └── audit_generator.py    # Audit report generation
├── api/
│   └── main.py               # FastAPI application
└── mock_data.json            # Sample dataset
```

### Frontend (React + TypeScript)
```
src/
├── components/
│   ├── layouts/
│   │   └── MainLayout.tsx    # Main app layout with sidebar
│   └── ui/                   # shadcn/ui components
├── pages/
│   ├── Dashboard.tsx         # Overview and statistics
│   ├── FraudAlerts.tsx       # Fraud list with filters
│   ├── Companies.tsx         # Company list
│   ├── CompanyDetail.tsx     # Detailed company analysis
│   ├── Invoices.tsx          # Invoice list
│   ├── InvoiceAudit.tsx      # Invoice audit trail
│   └── DataIngestion.tsx     # Data loading interface
├── services/
│   └── api.ts                # API client
└── types/
    └── types.ts              # TypeScript definitions
```

## Getting Started

### Prerequisites
- Python 3.8+
- Node.js 16+
- pnpm

### Backend Setup

1. Install Python dependencies:
```bash
cd backend
pip install -r requirements.txt
```

2. Start the FastAPI server:
```bash
cd backend/api
python main.py
```

The API will be available at `http://localhost:8000`

API documentation: `http://localhost:8000/docs`

### Frontend Setup

1. Install dependencies:
```bash
pnpm install
```

2. The frontend is already configured to connect to the backend at `http://localhost:8000`

## Usage

### Step 1: Start Backend
```bash
cd backend/api
python main.py
```

### Step 2: Access Frontend
Open the application in your browser (the development environment will provide the URL)

### Step 3: Ingest Data
1. Navigate to "Data Ingestion" page
2. Click "Ingest Mock Data" to load the sample dataset
3. Click "Run Fraud Detection" to analyze the data

### Step 4: Explore Results
- **Dashboard**: View overall statistics and high-risk companies
- **Fraud Alerts**: Browse all detected fraud cases with filters
- **Companies**: View company risk profiles
- **Invoices**: Explore invoice audit trails

## API Endpoints

### POST /ingest-data
Ingest GST data and build knowledge graph

**Request:**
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
Get detailed risk profile for a company

### GET /invoice-audit/{invoice_id}
Get audit trail for a specific invoice

### GET /fraud-statistics
Get overall fraud statistics

## Mock Dataset

The included mock dataset contains:
- **10 companies** with various statuses (active, inactive, cancelled)
- **12 invoices** demonstrating different fraud patterns
- **14 GST returns** (GSTR1 and GSTR3B)

### Fraud Examples in Dataset:
1. **FakeInvoice Corp** - Issues invoices without filing GSTR1
2. **Phantom Enterprises** - Missing trader (inactive status)
3. **CircleOne/Two/Three** - Circular trading pattern
4. **Missing Trader Ltd** - Claimed ITC but didn't pay tax

## Technology Stack

### Backend
- **FastAPI** - Modern Python web framework
- **NetworkX** - Graph analysis library
- **Pydantic** - Data validation
- **Uvicorn** - ASGI server

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - Component library
- **React Router** - Navigation
- **Axios** - HTTP client
- **Recharts** - Data visualization

## Risk Scoring Algorithm

Risk scores are calculated using weighted factors:

**Severity Weights:**
- HIGH: 10 points
- MEDIUM: 5 points
- LOW: 2 points

**Fraud Type Weights:**
- Circular Trading: 2.5x
- ITC Without Payment: 2.0x
- Missing Trader: 2.0x
- Fake Invoice: 1.5x
- GSTIN Misuse: 1.0x

**Risk Categories:**
- HIGH: Score ≥ 30
- MEDIUM: Score ≥ 15
- LOW: Score < 15

## Future Enhancements

- [ ] Neo4j integration for production-scale graphs
- [ ] Real-time fraud detection
- [ ] Machine learning-based pattern recognition
- [ ] Graph visualization componen
t
- [ ] Export audit reports to PDF
- [ ] Advanced filtering and search
- [ ] User authentication and role-based access
- [ ] Historical trend analysis

## License

© 2026 GST Fraud Detection System

## Support

For issues or questions, please refer to the API documentation at `http://localhost:8000/docs`
