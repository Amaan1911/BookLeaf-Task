# Author Royalty API

A REST API for managing author royalties, book sales, and withdrawal requests.

## Tech Stack

**Node.js with Express** - Chosen for its simplicity, excellent REST API support, and straightforward deployment on Render. In-memory storage is used as per requirements (data resets on server restart).

## API Endpoints

### 1. GET /authors
Returns all authors with their earnings and current balance.

**Response:**
```json
[
  {
    "id": 1,
    "name": "Priya Sharma",
    "total_earnings": 3825,
    "current_balance": 3825
  }
]
```

### 2. GET /authors/:id
Returns detailed information about a specific author including their books.

**Response:**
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
    }
  ]
}
```

### 3. GET /authors/:id/sales
Returns all sales for an author's books, sorted by date (newest first).

**Response:**
```json
[
  {
    "book_title": "The Silent River",
    "quantity": 40,
    "royalty_earned": 1800,
    "sale_date": "2025-01-12"
  }
]
```

### 4. POST /withdrawals
Creates a withdrawal request for an author.

**Request:**
```json
{
  "author_id": 1,
  "amount": 2000
}
```

**Validation Rules:**
- Minimum withdrawal: ₹500
- Amount cannot exceed current balance
- Author must exist

**Response (201):**
```json
{
  "id": 1,
  "author_id": 1,
  "amount": 2000,
  "status": "pending",
  "created_at": "2025-01-29T13:30:00.000Z",
  "new_balance": 1825
}
```

### 5. GET /authors/:id/withdrawals
Returns all withdrawal requests for an author, sorted by date (newest first).

**Response:**
```json
[
  {
    "id": 1,
    "author_id": 1,
    "amount": 2000,
    "status": "pending",
    "created_at": "2025-01-29T13:30:00.000Z"
  }
]
```

## Setup Instructions

### Local Development

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

3. Test the API:
```bash
# Visit in browser or use curl
curl http://localhost:3000/authors
```

### Deployment on Render

1. Push code to GitHub repository
2. Go to [render.com](https://render.com) and sign up
3. Click "New" → "Web Service"
4. Connect your GitHub repository
5. Configure:
   - **Build Command:** `npm install`
   - **Start Command:** `node index.js`
   - **Environment:** Node
6. Select "Free" tier
7. Click "Create Web Service"
8. Wait for deployment (you'll get a URL like `https://your-app.onrender.com`)

## Expected Starting Balances

- **Priya Sharma:** ₹3,825 (65 copies × ₹45 + 15 copies × ₹60)
- **Rahul Verma:** ₹9,975 (105 copies × ₹75 + 30 copies × ₹50 + 20 copies × ₹30)
- **Anita Desai:** ₹400 (10 copies × ₹40)

## Assumptions

1. **In-memory storage:** Data resets on server restart (as per requirements)
2. **No authentication:** All endpoints are publicly accessible
3. **Withdrawal status:** All withdrawals are created with "pending" status
4. **Date format:** ISO 8601 format for timestamps
5. **Currency:** All amounts in Indian Rupees (₹)

## Time Spent

Approximately **2 hours** including:
- Planning and understanding requirements (30 min)
- Implementation (1 hour)
- Testing and documentation (30 min)

## Testing

Test the deployed API:
```bash
# Get all authors
curl https://your-app.onrender.com/authors

# Get specific author
curl https://your-app.onrender.com/authors/1

# Create withdrawal
curl -X POST https://your-app.onrender.com/withdrawals \
  -H "Content-Type: application/json" \
  -d '{"author_id": 1, "amount": 2000}'
```
