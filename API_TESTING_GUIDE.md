# API Testing Guide - Author Royalty System

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Server
```bash
npm start
```

You should see:
```
Server running on port 3000
Visit http://localhost:3000/authors to test
```

---

## All API Routes

### Route 1: GET /authors
**Purpose:** Get list of all authors with their earnings

**URL:** `http://localhost:3000/authors`

**Method:** GET

**Expected Response (200 OK):**
```json
[
  {
    "id": 1,
    "name": "Priya Sharma",
    "total_earnings": 3825,
    "current_balance": 3825
  },
  {
    "id": 2,
    "name": "Rahul Verma",
    "total_earnings": 9975,
    "current_balance": 9975
  },
  {
    "id": 3,
    "name": "Anita Desai",
    "total_earnings": 400,
    "current_balance": 400
  }
]
```

**Test in Browser:**
- Simply visit: `http://localhost:3000/authors`

**Test in PowerShell:**
```powershell
Invoke-WebRequest -Uri http://localhost:3000/authors -UseBasicParsing | Select-Object -ExpandProperty Content
```

---

### Route 2: GET /authors/:id
**Purpose:** Get detailed information about a specific author

**URL:** `http://localhost:3000/authors/1`

**Method:** GET

**Expected Response (200 OK):**
```json
{
  "id": 1,
  "name": "Priya Sharma",
  "email": "priya@email.com",
  "current_balance": 3825,
  "total_earnings": 3825,
  "total_books": 2,
  "books": [
    {
      "id": 1,
      "title": "The Silent River",
      "royalty_per_sale": 45,
      "total_sold": 65,
      "total_royalty": 2925
    },
    {
      "id": 2,
      "title": "Midnight in Mumbai",
      "royalty_per_sale": 60,
      "total_sold": 15,
      "total_royalty": 900
    }
  ]
}
```

**Test in Browser:**
- Visit: `http://localhost:3000/authors/1`
- Try: `http://localhost:3000/authors/2`
- Try: `http://localhost:3000/authors/3`

**Test in PowerShell:**
```powershell
# Author 1 (Priya)
Invoke-WebRequest -Uri http://localhost:3000/authors/1 -UseBasicParsing | Select-Object -ExpandProperty Content

# Author 2 (Rahul)
Invoke-WebRequest -Uri http://localhost:3000/authors/2 -UseBasicParsing | Select-Object -ExpandProperty Content

# Author 3 (Anita)
Invoke-WebRequest -Uri http://localhost:3000/authors/3 -UseBasicParsing | Select-Object -ExpandProperty Content
```

**Error Test (404):**
```powershell
# Non-existent author
Invoke-WebRequest -Uri http://localhost:3000/authors/999 -UseBasicParsing
```

---

### Route 3: GET /authors/:id/sales
**Purpose:** Get all sales for an author's books

**URL:** `http://localhost:3000/authors/1/sales`

**Method:** GET

**Expected Response (200 OK):**
```json
[
  {
    "book_title": "The Silent River",
    "quantity": 40,
    "royalty_earned": 1800,
    "sale_date": "2025-01-12"
  },
  {
    "book_title": "Midnight in Mumbai",
    "quantity": 15,
    "royalty_earned": 900,
    "sale_date": "2025-01-08"
  },
  {
    "book_title": "The Silent River",
    "quantity": 25,
    "royalty_earned": 1125,
    "sale_date": "2025-01-05"
  }
]
```

**Test in Browser:**
- Visit: `http://localhost:3000/authors/1/sales`
- Try: `http://localhost:3000/authors/2/sales`

**Test in PowerShell:**
```powershell
# Priya's sales
Invoke-WebRequest -Uri http://localhost:3000/authors/1/sales -UseBasicParsing | Select-Object -ExpandProperty Content

# Rahul's sales
Invoke-WebRequest -Uri http://localhost:3000/authors/2/sales -UseBasicParsing | Select-Object -ExpandProperty Content

# Anita's sales
Invoke-WebRequest -Uri http://localhost:3000/authors/3/sales -UseBasicParsing | Select-Object -ExpandProperty Content
```

---

### Route 4: POST /withdrawals
**Purpose:** Create a withdrawal request for an author

**URL:** `http://localhost:3000/withdrawals`

**Method:** POST

**Request Body:**
```json
{
  "author_id": 1,
  "amount": 2000
}
```

**Expected Response (201 Created):**
```json
{
  "id": 1,
  "author_id": 1,
  "amount": 2000,
  "status": "pending",
  "created_at": "2026-01-29T13:42:42.475Z",
  "new_balance": 1825
}
```

**Test in PowerShell:**

**✅ Valid Withdrawal:**
```powershell
Invoke-WebRequest -Uri http://localhost:3000/withdrawals -Method POST -Body '{"author_id": 1, "amount": 2000}' -ContentType "application/json" -UseBasicParsing | Select-Object -ExpandProperty Content
```

**❌ Test Validation: Amount Less Than ₹500 (400 Error):**
```powershell
try {
    Invoke-WebRequest -Uri http://localhost:3000/withdrawals -Method POST -Body '{"author_id": 1, "amount": 300}' -ContentType "application/json" -UseBasicParsing
} catch {
    Write-Host "Status Code:" $_.Exception.Response.StatusCode.value__
    $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
    Write-Host "Error:" $reader.ReadToEnd()
}
```

**Expected Error:**
```json
{
  "error": "Minimum withdrawal amount is ₹500"
}
```

**❌ Test Validation: Amount Exceeds Balance (400 Error):**
```powershell
try {
    Invoke-WebRequest -Uri http://localhost:3000/withdrawals -Method POST -Body '{"author_id": 1, "amount": 50000}' -ContentType "application/json" -UseBasicParsing
} catch {
    Write-Host "Status Code:" $_.Exception.Response.StatusCode.value__
    $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
    Write-Host "Error:" $reader.ReadToEnd()
}
```

**Expected Error:**
```json
{
  "error": "Insufficient balance. Current balance: ₹3825"
}
```

**❌ Test Validation: Invalid Author (404 Error):**
```powershell
try {
    Invoke-WebRequest -Uri http://localhost:3000/withdrawals -Method POST -Body '{"author_id": 999, "amount": 1000}' -ContentType "application/json" -UseBasicParsing
} catch {
    Write-Host "Status Code:" $_.Exception.Response.StatusCode.value__
    $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
    Write-Host "Error:" $reader.ReadToEnd()
}
```

**Expected Error:**
```json
{
  "error": "Author not found"
}
```

---

### Route 5: GET /authors/:id/withdrawals
**Purpose:** Get all withdrawal requests for an author

**URL:** `http://localhost:3000/authors/1/withdrawals`

**Method:** GET

**Expected Response (200 OK):**
```json
[
  {
    "id": 1,
    "author_id": 1,
    "amount": 2000,
    "status": "pending",
    "created_at": "2026-01-29T13:42:42.475Z"
  }
]
```

**Test in Browser:**
- Visit: `http://localhost:3000/authors/1/withdrawals`

**Test in PowerShell:**
```powershell
Invoke-WebRequest -Uri http://localhost:3000/authors/1/withdrawals -UseBasicParsing | Select-Object -ExpandProperty Content
```

---

## Complete Testing Workflow

### Step 1: Start Server
```bash
npm start
```

### Step 2: Test All Endpoints in Order

```powershell
# 1. Get all authors
Write-Host "`n=== TEST 1: GET /authors ===" -ForegroundColor Green
Invoke-WebRequest -Uri http://localhost:3000/authors -UseBasicParsing | Select-Object -ExpandProperty Content

# 2. Get author details
Write-Host "`n=== TEST 2: GET /authors/1 ===" -ForegroundColor Green
Invoke-WebRequest -Uri http://localhost:3000/authors/1 -UseBasicParsing | Select-Object -ExpandProperty Content

# 3. Get author sales
Write-Host "`n=== TEST 3: GET /authors/1/sales ===" -ForegroundColor Green
Invoke-WebRequest -Uri http://localhost:3000/authors/1/sales -UseBasicParsing | Select-Object -ExpandProperty Content

# 4. Create withdrawal
Write-Host "`n=== TEST 4: POST /withdrawals ===" -ForegroundColor Green
Invoke-WebRequest -Uri http://localhost:3000/withdrawals -Method POST -Body '{"author_id": 1, "amount": 2000}' -ContentType "application/json" -UseBasicParsing | Select-Object -ExpandProperty Content

# 5. Get withdrawals
Write-Host "`n=== TEST 5: GET /authors/1/withdrawals ===" -ForegroundColor Green
Invoke-WebRequest -Uri http://localhost:3000/authors/1/withdrawals -UseBasicParsing | Select-Object -ExpandProperty Content

# 6. Verify balance updated
Write-Host "`n=== TEST 6: Verify Updated Balance ===" -ForegroundColor Green
Invoke-WebRequest -Uri http://localhost:3000/authors/1 -UseBasicParsing | Select-Object -ExpandProperty Content
```

---

## Expected Earnings Verification

### Priya Sharma (Author 1)
- **The Silent River:** 65 copies × ₹45 = ₹2,925
- **Midnight in Mumbai:** 15 copies × ₹60 = ₹900
- **Total Earnings:** ₹3,825

### Rahul Verma (Author 2)
- **Code & Coffee:** 105 copies × ₹75 = ₹7,875
- **Startup Diaries:** 30 copies × ₹50 = ₹1,500
- **Poetry of Pain:** 20 copies × ₹30 = ₹600
- **Total Earnings:** ₹9,975

### Anita Desai (Author 3)
- **Garden of Words:** 10 copies × ₹40 = ₹400
- **Total Earnings:** ₹400

---

## Using Postman (Alternative)

### Import Collection
Create a new Postman collection with these requests:

1. **GET All Authors**
   - Method: GET
   - URL: `http://localhost:3000/authors`

2. **GET Author Details**
   - Method: GET
   - URL: `http://localhost:3000/authors/1`

3. **GET Author Sales**
   - Method: GET
   - URL: `http://localhost:3000/authors/1/sales`

4. **POST Create Withdrawal**
   - Method: POST
   - URL: `http://localhost:3000/withdrawals`
   - Headers: `Content-Type: application/json`
   - Body (raw JSON):
     ```json
     {
       "author_id": 1,
       "amount": 2000
     }
     ```

5. **GET Author Withdrawals**
   - Method: GET
   - URL: `http://localhost:3000/authors/1/withdrawals`

---

## Troubleshooting

### Server won't start?
```bash
# Check if port 3000 is already in use
netstat -ano | findstr :3000

# Kill the process if needed
taskkill /PID <process_id> /F

# Restart server
npm start
```

### Dependencies not installed?
```bash
npm install
```

### Want to reset data?
Simply restart the server - all data is in-memory and will reset.

---

## Summary of HTTP Status Codes

| Endpoint | Success | Error Scenarios |
|----------|---------|-----------------|
| GET /authors | 200 OK | - |
| GET /authors/:id | 200 OK | 404 (author not found) |
| GET /authors/:id/sales | 200 OK | 404 (author not found) |
| POST /withdrawals | 201 Created | 400 (validation), 404 (author not found) |
| GET /authors/:id/withdrawals | 200 OK | 404 (author not found) |
