# How to Use the GST Fraud Detection System

## Step-by-Step Guide

### Prerequisites
- Python 3.8 or higher installed
- Node.js 16+ and pnpm installed
- Terminal/Command prompt access

---

## Part 1: Starting the Backend

### Option A: Using the Startup Script (Recommended)
```bash
cd backend
chmod +x start.sh
./start.sh
```

### Option B: Manual Start
```bash
# Install dependencies
cd backend
pip install -r requirements.txt

# Start server
cd api
python main.py
```

**Expected Output:**
```
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**Verify Backend is Running:**
Open browser to `http://localhost:8000/docs` - you should see the API documentation.

---

## Part 2: Using the Frontend

The frontend is already configured. Simply access it through your development environment.

---

## Part 3: Running Fraud Detection

### Step 1: Navigate to Data Ingestion
1. Click on **"Data Ingestion"** in the sidebar
2. You'll see a 3-step process

### Step 2: Ingest Mock Data
1. Click the **"Ingest Mock Data"** button
2. Wait for the success message
3. You'll see graph statistics:
   - Total Nodes: 36
   - Total Edges: 48
   - Companies: 10
   - Invoices: 12
   - Returns: 14

### Step 3: Run Fraud Detection
1. Click the **"Run Fraud Detection"** button
2. Wait for analysis to complete (takes 1-2 seconds)
3. You'll see detection results:
   - Total Frauds: ~15
   - High Risk Companies: ~5
   - Risk Distribution

### Step 4: Explore Results
Click on any of these buttons:
- **View Dashboard** - See overview
- **View Fraud Alerts** - Browse all frauds
- **View Companies** - Check risk profiles

---

## Part 4: Exploring the Dashboard

### Dashboard Page
**What you'll see:**
- 4 statistics cards:
  - Total Frauds Detected
  - High Risk Companies
  - Medium Risk Companies
  - Total Companies At Risk
- Fraud Type Distribution chart
- Top 10 High-Risk Companies list

**What you can do:**
- Click on any company GSTIN to view details
- Click "View All" to see all fraud alerts
- Click "Refresh" to reload data

---

## Part 5: Investigating Fraud Alerts

### Fraud Alerts Page
**Features:**
- Search by GSTIN or description
- Filter by severity (HIGH/MEDIUM/LOW)
- Filter by fraud type

**Each fraud card shows:**
- Severity badge (color-coded)
- Fraud type badge
- Company GSTIN (clickable)
- Description of the fraud
- Number of involved entities
- Evidence details

**Example Frauds to Look For:**
1. **22AABCU1111G1Z3** (FakeInvoice Corp)
   - Type: Fake Invoice Fraud
   - Severity: MEDIUM
   - Issue: Issued invoices without filing GSTR1

2. **33AABCS1234D1Z1** (Missing Trader Ltd)
   - Type: Missing Trader
   - Severity: HIGH
   - Issue: Claimed ITC but disappeared (cancelled status)

3. **09AADCB2230M1ZX** (CircleOne Trading)
   - Type: Circular Trading
   - Severity: HIGH
   - Issue: Part of circular trading ring

---

## Part 6: Company Detail Investigation

### Viewing Company Details
1. Click on any company GSTIN from Dashboard or Fraud Alerts
2. You'll see a comprehensive audit report

**Company Detail Page Sections:**

1. **Risk Overview** (3 cards)
   - Risk Score (color-coded)
   - Frauds Detected count
   - Fraud Types count

2. **Transaction Summary**
   - Invoices Issued
   - ITC Claimed
   - Tax Paid
   - Net Tax Position

3. **Related Entities**
   - Suppliers list (clickable)
   - Customers list (clickable)

4. **Detailed Findings**
   - Each fraud with severity badge
   - Description and evidence
   - Detection rule explanation

5. **Recommendations**
   - Suggested investigation actions
   - Verification steps

**Try This:**
- Click on "22AABCU1111G1Z3" to see a fake invoice fraud case
- Click on "09AADCB2230M1ZX" to see circular trading
- Click on related entities to navigate between companies

---

## Part 7: Invoice Audit Trail

### Viewing Invoice Audits
1. Go to **Invoices** page
2. Search for an invoice (e.g., "INV-2024-003")
3. Click **"View Audit"**

**Invoice Audit Page Shows:**

1. **Invoice Details**
   - Invoice Type, Amount, Tax, Date

2. **Parties Involved**
   - Issuer (with tax payment status)
   - Recipient

3. **Fraud Alerts** (if any)
   - Related fraud cases
   - Severity and description

4. **Audit Trail** (Timeline)
   - Step-by-step chronological events
   - Invoice issued
   - ITC claimed
   - GSTR1 filing status
   - Tax payment status
   - Warnings highlighted in red

**Try This:**
- View "INV-2024-003" - involved in fake invoice fraud
- View "INV-2024-006" - part of circular trading
- Notice the warning icons (⚠️) for issues

---

## Part 8: Understanding the Results

### Risk Levels Explained

**HIGH Risk (Red)**
- Risk Score ≥ 30
- Multiple frauds or severe violations
- Immediate investigation required
- Examples: Circular trading, Missing traders

**MEDIUM Risk (Orange)**
- Risk Score ≥ 15
- Moderate violations
- Investigation recommended
- Examples: Invoice mismatches, Pattern anomalies

**LOW Risk (Gray)**
- Risk Score < 15
- Minor issues
- Monitoring recommended

### Fraud Types Explained

1. **Fake Invoice Fraud**
   - Company issues invoices but doesn't file GSTR1
   - Or files with significant mismatches (>20%)

2. **ITC Without Payment**
   - Company claims ITC from suppliers
   - But those suppliers didn't pay tax

3. **Circular Trading**
   - Companies trade in a loop
   - Artificially inflates turnover
   - Example: A→B→C→A

4. **Missing Trader**
   - Company claims ITC
   - Then disappears (inactive/cancelled)
   - Doesn't pay tax owed

5. **GSTIN Misuse**
   - Excessive invoices (>100)
   - Unusually high values (avg >₹1M)

---

## Part 9: Common Use Cases

### Use Case 1: Find All High-Risk Companies
1. Go to Dashboard
2. Scroll to "High Risk Companies" section
3. Click on any company to investigate

### Use Case 2: Investigate Circular Trading
1. Go to Fraud Alerts
2. Filter by type: "Circular Trading"
3. Click on any company in the cycle
4. View "Related Entities" to see the full ring

### Use Case 3: Verify Invoice Legitimacy
1. Go to Invoices page
2. Search for invoice ID
3. Click "View Audit"
4. Check if issuer paid tax
5. Check if GSTR1 was filed

### Use Case 4: Track Missing Traders
1. Go to Fraud Alerts
2. Filter by type: "Missing Trader"
3. View company details
4. Check status (should be "cancelled" or "inactive")
5. Review ITC claimed vs tax paid

---

## Part 10: API Usage (Advanced)

### Using cURL

```bash
# Health check
curl http://localhost:8000/health

# Get statistics
curl http://localhost:8000/fraud-statistics

# Get company risk
curl http://localhost:8000/company-risk/22AABCU1111G1Z3

# Get invoice audit
curl http://localhost:8000/invoice-audit/INV-2024-003
```

### Using Python

```python
import requests

# Get fraud statistics
response = requests.get('http://localhost:8000/fraud-statistics')
data = response.json()
print(f"Total frauds: {data['statistics']['total_frauds_detected']}")

# Get company risk
gstin = '22AABCU1111G1Z3'
response = requests.get(f'http://localhost:8000/company-risk/{gstin}')
risk = response.json()
print(f"Risk score: {risk['risk_profile']['risk_score']}")
```

---

## Troubleshooting

### Backend Issues

**Problem:** Backend won't start
```bash
# Check Python version
python3 --version  # Should be 3.8+

# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
```

**Problem:** Port 8000 already in use
```bash
# Find and kill process
lsof -ti:8000 | xargs kill -9

# Or use different port
uvicorn main:app --port 8001
```

### Frontend Issues

**Problem:** Can't connect to backend
- Ensure backend is running: `curl http://localhost:8000/health`
- Check browser console for errors
- Verify API URL in `src/services/api.ts`

**Problem:** No data showing
1. Go to Data Ingestion page
2. Click "Ingest Mock Data"
3. Click "Run Fraud Detection"
4. Refresh the page

### Data Issues

**Problem:** Want to reset data
1. Restart the backend server (Ctrl+C, then restart)
2. Go to Data Ingestion
3. Ingest data again

---

## Tips and Best Practices

1. **Always ingest data first** before viewing other pages
2. **Use filters** in Fraud Alerts to focus on specific issues
3. **Follow the links** - click on GSTINs to navigate between related entities
4. **Check the audit trail** for invoices to understand the full story
5. **Read the recommendations** in company details for investigation guidance

---

## Next Steps

After exploring the system:
1. Review the code in `backend/` to understand fraud detection logic
2. Check `backend/API_EXAMPLES.md` for API integration examples
3. Read `PROJECT_SUMMARY.md` for technical details
4. Customize fraud detection rules in `backend/fraud_rules/fraud_detector.py`
5. Add your own data by modifying `backend/mock_data.json`

---

## Support

- **API Documentation:** http://localhost:8000/docs
- **Project Summary:** See PROJECT_SUMMARY.md
- **Quick Start:** See QUICKSTART.md
- **API Examples:** See backend/API_EXAMPLES.md

---

**Enjoy exploring the GST Fraud Detection System!** 🔍
