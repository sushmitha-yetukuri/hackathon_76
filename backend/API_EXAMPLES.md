# API Examples - GST Fraud Detection System

## Base URL
```
http://localhost:8000
```

## 1. Ingest Data

### Request
```bash
curl -X POST "http://localhost:8000/ingest-data" \
  -H "Content-Type: application/json" \
  -d @backend/mock_data.json
```

### Response
```json
{
  "status": "success",
  "message": "Data ingested successfully",
  "graph_statistics": {
    "total_nodes": 36,
    "total_edges": 48,
    "companies": 10,
    "invoices": 12,
    "returns": 14
  }
}
```

## 2. Detect Fraud

### Request
```bash
curl -X POST "http://localhost:8000/detect-fraud"
```

### Response
```json
{
  "status": "success",
  "frauds_detected": 15,
  "high_risk_companies": 5,
  "fraud_summary": {
    "total_companies_at_risk": 8,
    "total_frauds_detected": 15,
    "risk_distribution": {
      "HIGH": 5,
      "MEDIUM": 2,
      "LOW": 1
    },
    "fraud_type_distribution": {
      "FAKE_INVOICE_FRAUD": 1,
      "ITC_WITHOUT_PAYMENT": 2,
      "CIRCULAR_TRADING": 3,
      "MISSING_TRADER": 1,
      "GSTIN_MISUSE": 2
    }
  },
  "top_risk_companies": [
    {
      "gstin": "09AADCB2230M1ZX",
      "risk_score": 50.0,
      "risk_level": "HIGH",
      "fraud_count": 2,
      "fraud_types": ["CIRCULAR_TRADING", "ITC_WITHOUT_PAYMENT"],
      "explanations": [...]
    }
  ]
}
```

## 3. Get Company Risk Profile

### Request
```bash
curl "http://localhost:8000/company-risk/22AABCU1111G1Z3"
```

### Response
```json
{
  "status": "success",
  "risk_profile": {
    "gstin": "22AABCU1111G1Z3",
    "risk_score": 15.0,
    "risk_level": "MEDIUM",
    "fraud_count": 1,
    "fraud_types": ["FAKE_INVOICE_FRAUD"],
    "explanations": [
      {
        "fraud_type": "FAKE_INVOICE_FRAUD",
        "severity": "MEDIUM",
        "description": "Mismatch between issued invoices and GSTR1: 252000.00",
        "score_contribution": 7.5
      }
    ],
    "frauds": [...]
  },
  "audit_report": {
    "gstin": "22AABCU1111G1Z3",
    "company_name": "FakeInvoice Corp",
    "status": "active",
    "audit_date": "2026-02-27T10:30:00",
    "risk_profile": {...},
    "fraud_summary": {
      "total_frauds": 1,
      "fraud_types": ["FAKE_INVOICE_FRAUD"],
      "highest_severity": "MEDIUM"
    },
    "detailed_findings": [
      {
        "fraud_type": "FAKE_INVOICE_FRAUD",
        "severity": "MEDIUM",
        "description": "Mismatch between issued invoices and GSTR1: 252000.00",
        "evidence": {
          "invoices_issued": 2,
          "invoice_tax": 252000,
          "gstr1_tax": 0,
          "mismatch": 252000
        },
        "rule_triggered": "Rule: Company issued invoices but failed to file GSTR1 or filed with significant mismatches"
      }
    ],
    "transaction_summary": {
      "invoices_issued": 2,
      "invoices_received": 0,
      "total_issued_value": 1400000,
      "total_itc_claimed": 0,
      "total_tax_paid": 0,
      "net_tax_position": 0
    },
    "related_entities": {
      "suppliers": [],
      "customers": ["29AAFCD5862R1ZR", "07AABCT5678F1Z2"],
      "total_suppliers": 0,
      "total_customers": 2
    },
    "recommendations": [
      "Verify all issued invoices against GSTR1 filings",
      "Request supporting documents for all transactions"
    ]
  }
}
```

## 4. Get Invoice Audit Trail

### Request
```bash
curl "http://localhost:8000/invoice-audit/INV-2024-003"
```

### Response
```json
{
  "status": "success",
  "audit_trail": {
    "invoice_id": "INV-2024-003",
    "invoice_type": "B2B",
    "amount": 800000,
    "tax_amount": 144000,
    "date": "2024-02-01",
    "issuer": {
      "gstin": "22AABCU1111G1Z3",
      "name": "FakeInvoice Corp",
      "tax_paid": false
    },
    "recipient": {
      "gstin": "29AAFCD5862R1ZR",
      "name": "Global Traders Pvt Ltd"
    },
    "fraud_flags": true,
    "related_frauds": [
      {
        "fraud_type": "FAKE_INVOICE_FRAUD",
        "severity": "MEDIUM",
        "description": "Mismatch between issued invoices and GSTR1: 252000.00"
      }
    ],
    "audit_trail": [
      {
        "step": 1,
        "action": "Invoice Issued",
        "entity": "22AABCU1111G1Z3",
        "details": "Invoice INV-2024-003 issued for amount 800000 with tax 144000"
      },
      {
        "step": 2,
        "action": "ITC Claimed",
        "entity": "29AAFCD5862R1ZR",
        "details": "Recipient claimed ITC of 144000"
      },
      {
        "step": 3,
        "action": "GSTR1 Not Filed",
        "entity": "22AABCU1111G1Z3",
        "details": "⚠️ Warning: Issuer has not filed GSTR1"
      },
      {
        "step": 4,
        "action": "Tax Not Paid",
        "entity": "22AABCU1111G1Z3",
        "details": "⚠️ Warning: Issuer has not paid tax"
      }
    ]
  }
}
```

## 5. Get Fraud Statistics

### Request
```bash
curl "http://localhost:8000/fraud-statistics"
```

### Response
```json
{
  "status": "success",
  "statistics": {
    "total_companies_at_risk": 8,
    "total_frauds_detected": 15,
    "risk_distribution": {
      "HIGH": 5,
      "MEDIUM": 2,
      "LOW": 1
    },
    "fraud_type_distribution": {
      "FAKE_INVOICE_FRAUD": 1,
      "ITC_WITHOUT_PAYMENT": 2,
      "CIRCULAR_TRADING": 3,
      "MISSING_TRADER": 1,
      "GSTIN_MISUSE": 2
    }
  },
  "high_risk_companies": [
    {
      "gstin": "09AADCB2230M1ZX",
      "risk_score": 50.0,
      "risk_level": "HIGH",
      "fraud_count": 2,
      "fraud_types": ["CIRCULAR_TRADING", "ITC_WITHOUT_PAYMENT"]
    },
    {
      "gstin": "06AADCB2231M1ZY",
      "risk_score": 50.0,
      "risk_level": "HIGH",
      "fraud_count": 2,
      "fraud_types": ["CIRCULAR_TRADING", "ITC_WITHOUT_PAYMENT"]
    },
    {
      "gstin": "19AADCB2232M1ZZ",
      "risk_score": 50.0,
      "risk_level": "HIGH",
      "fraud_count": 2,
      "fraud_types": ["CIRCULAR_TRADING", "ITC_WITHOUT_PAYMENT"]
    }
  ],
  "all_frauds": [...]
}
```

## 6. Health Check

### Request
```bash
curl "http://localhost:8000/health"
```

### Response
```json
{
  "status": "healthy",
  "graph_loaded": true,
  "frauds_detected": 15
}
```

## Error Responses

### 400 Bad Request - No Data Ingested
```json
{
  "detail": "No data ingested. Please call /ingest-data first."
}
```

### 400 Bad Request - No Fraud Detection Run
```json
{
  "detail": "No fraud detection run. Please call /detect-fraud first."
}
```

### 404 Not Found - Company Not Found
```json
{
  "detail": "Company not found"
}
```

### 404 Not Found - Invoice Not Found
```json
{
  "detail": "Invoice not found"
}
```

### 500 Internal Server Error
```json
{
  "detail": "Error detecting fraud: [error message]"
}
```

## Complete Workflow Example

```bash
# Step 1: Ingest data
curl -X POST "http://localhost:8000/ingest-data" \
  -H "Content-Type: application/json" \
  -d @backend/mock_data.json

# Step 2: Run fraud detection
curl -X POST "http://localhost:8000/detect-fraud"

# Step 3: Get statistics
curl "http://localhost:8000/fraud-statistics"

# Step 4: Investigate specific company
curl "http://localhost:8000/company-risk/22AABCU1111G1Z3"

# Step 5: Check invoice audit trail
curl "http://localhost:8000/invoice-audit/INV-2024-003"
```

## Python Example

```python
import requests

BASE_URL = "http://localhost:8000"

# Load data
with open('backend/mock_data.json', 'r') as f:
    data = json.load(f)

response = requests.post(f"{BASE_URL}/ingest-data", json=data)
print(response.json())

# Run detection
response = requests.post(f"{BASE_URL}/detect-fraud")
results = response.json()
print(f"Detected {results['frauds_detected']} frauds")

# Get company risk
gstin = "22AABCU1111G1Z3"
response = requests.get(f"{BASE_URL}/company-risk/{gstin}")
risk_data = response.json()
print(f"Risk Score: {risk_data['risk_profile']['risk_score']}")
```

## JavaScript/TypeScript Example

```typescript
const BASE_URL = 'http://localhost:8000';

// Load data
const mockData = await fetch('/backend/mock_data.json').then(r => r.json());
const ingestResponse = await fetch(`${BASE_URL}/ingest-data`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(mockData)
});

// Run detection
const detectResponse = await fetch(`${BASE_URL}/detect-fraud`, {
  method: 'POST'
});
const results = await detectResponse.json();
console.log(`Detected ${results.frauds_detected} frauds`);

// Get company risk
const gstin = '22AABCU1111G1Z3';
const riskResponse = await fetch(`${BASE_URL}/company-risk/${gstin}`);
const riskData = await riskResponse.json();
console.log(`Risk Score: ${riskData.risk_profile.risk_score}`);
```
