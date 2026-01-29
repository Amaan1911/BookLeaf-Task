# Quick Reference - API Routes

## Start Server
```bash
npm start
```

## All Routes Summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/authors` | List all authors with earnings |
| GET | `/authors/:id` | Get author details with books |
| GET | `/authors/:id/sales` | Get author's sales history |
| POST | `/withdrawals` | Create withdrawal request |
| GET | `/authors/:id/withdrawals` | Get author's withdrawals |

## Quick Browser Tests

1. **All Authors:** http://localhost:3000/authors
2. **Author 1 (Priya):** http://localhost:3000/authors/1
3. **Author 2 (Rahul):** http://localhost:3000/authors/2
4. **Author 3 (Anita):** http://localhost:3000/authors/3
5. **Priya's Sales:** http://localhost:3000/authors/1/sales
6. **Priya's Withdrawals:** http://localhost:3000/authors/1/withdrawals

## Quick PowerShell Test Script

Copy and paste this entire block into PowerShell:

```powershell
# Test all endpoints
Write-Host "`n1. GET /authors" -ForegroundColor Cyan
Invoke-WebRequest -Uri http://localhost:3000/authors -UseBasicParsing | Select-Object -ExpandProperty Content

Write-Host "`n2. GET /authors/1" -ForegroundColor Cyan
Invoke-WebRequest -Uri http://localhost:3000/authors/1 -UseBasicParsing | Select-Object -ExpandProperty Content

Write-Host "`n3. GET /authors/1/sales" -ForegroundColor Cyan
Invoke-WebRequest -Uri http://localhost:3000/authors/1/sales -UseBasicParsing | Select-Object -ExpandProperty Content

Write-Host "`n4. POST /withdrawals (₹2000)" -ForegroundColor Cyan
Invoke-WebRequest -Uri http://localhost:3000/withdrawals -Method POST -Body '{"author_id": 1, "amount": 2000}' -ContentType "application/json" -UseBasicParsing | Select-Object -ExpandProperty Content

Write-Host "`n5. GET /authors/1/withdrawals" -ForegroundColor Cyan
Invoke-WebRequest -Uri http://localhost:3000/authors/1/withdrawals -UseBasicParsing | Select-Object -ExpandProperty Content

Write-Host "`n6. Verify balance updated" -ForegroundColor Cyan
Invoke-WebRequest -Uri http://localhost:3000/authors -UseBasicParsing | Select-Object -ExpandProperty Content
```

## Expected Balances

- **Priya Sharma:** ₹3,825
- **Rahul Verma:** ₹9,975
- **Anita Desai:** ₹400

## Validation Tests

### Minimum Amount (Should fail with 400)
```powershell
Invoke-WebRequest -Uri http://localhost:3000/withdrawals -Method POST -Body '{"author_id": 1, "amount": 300}' -ContentType "application/json" -UseBasicParsing
```

### Exceeds Balance (Should fail with 400)
```powershell
Invoke-WebRequest -Uri http://localhost:3000/withdrawals -Method POST -Body '{"author_id": 1, "amount": 50000}' -ContentType "application/json" -UseBasicParsing
```

### Invalid Author (Should fail with 404)
```powershell
Invoke-WebRequest -Uri http://localhost:3000/withdrawals -Method POST -Body '{"author_id": 999, "amount": 1000}' -ContentType "application/json" -UseBasicParsing
```
