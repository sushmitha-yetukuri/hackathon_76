# GST Fraud Detection System Requirements Document

## 1. Application Overview

### 1.1 Application Name
GST Fraud Detection System

### 1.2 Application Description
A Knowledge Graph-based GST fraud detection system that identifies fraudulent activities including fake invoice fraud, ITC claimed without tax payment, circular trading scam, missing trader fraud, and GSTIN misuse. The system uses graph algorithms to detect multi-hop relationships and cycles, providing risk scoring and explainable audit reports.

## 2. Core Features

### 2.1 Graph Schema Definition
- Node Types: Company (GSTIN), Invoice, Return
- Edge Types: ISSUED, CLAIMED_ITC, FILED_GSTR1, FILED_GSTR3B, PAID_TAX
- Attributes: tax amount, filing status, timestamps

### 2.2 Graph Construction Module
- Accept mock JSON input for companies, invoices, and returns
- Convert input data to graph structure using NetworkX
- Store node and edge attributes including tax amounts and filing status

### 2.3 Fraud Detection Engine
- Rule-based detection using graph traversal algorithms
- Detect the following fraud types:
  - Fake Invoice Fraud
  - ITC claimed without tax payment
  - Circular Trading Scam
  - Missing Trader Fraud
  - GSTIN Misuse
- Multi-hop relationship detection
- Cycle detection using graph algorithms
- Compute risk score per company

### 2.4 Risk Scoring System
- Weighted scoring mechanism based on fraud severity
- Risk categorization: LOW, MEDIUM, HIGH
- Store explanation reasons for each risk assessment

### 2.5 Explainable Audit Generator
- Generate human-readable fraud explanations
- Identify which detection rule was triggered
- List all involved entities (companies, invoices, returns)

### 2.6 REST API Endpoints
- POST /ingest-data: Accept and process input data
- POST /detect-fraud: Run fraud detection analysis
- GET /company-risk/{gstin}: Retrieve risk profile for specific company
- GET /invoice-audit/{invoice_id}: Get audit trail for specific invoice

### 2.7 React Dashboard
- Company risk leaderboard displaying high-risk entities
- Fraud alert list with filtering capabilities
- Drill-down view for detailed company analysis
- Graph visualization component (optional)

## 3. Technical Architecture

### 3.1 Backend Structure
- Technology: Python FastAPI
- Graph Engine: NetworkX
- In-memory graph storage for MVP

### 3.2 Frontend Structure
- Technology: React
- Dashboard components for data visualization

### 3.3 Folder Structure
```
graph_engine/       # Graph construction and management
fraud_rules/        # Fraud detection rule implementations
risk_scoring/       # Risk calculation and categorization
api/                # FastAPI endpoints
frontend/           # React dashboard components
```

## 4. Data Requirements

### 4.1 Input Data Format
- Mock JSON dataset including:
  - Company information with GSTIN
  - Invoice records with issuer and recipient
  - Return filing data (GSTR1, GSTR3B)
  - Tax payment records

### 4.2 Output Data Format
- Risk scores with explanations
- Fraud detection results with triggered rules
- Audit reports with entity relationships

## 5. Code Quality Requirements
- Clean, modular code structure
- Clear separation of concerns
- Comprehensive comments explaining fraud detection logic
- Professional architecture suitable for production deployment
- Scalable design for future migration to Neo4j

## 6. Deliverables
- Complete backend module structure
- Key code modules with fraud detection logic
- Example mock JSON dataset
- Sample API request/response examples
- Dashboard component structure and layout