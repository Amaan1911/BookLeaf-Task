const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Seed Data
const authors = [
  { id: 1, name: 'Priya Sharma', email: 'priya@email.com', bank_account: '1234567890', ifsc: 'HDFC0001234' },
  { id: 2, name: 'Rahul Verma', email: 'rahul@email.com', bank_account: '0987654321', ifsc: 'ICIC0005678' },
  { id: 3, name: 'Anita Desai', email: 'anita@email.com', bank_account: '5678901234', ifsc: 'SBIN0009012' }
];

const books = [
  { id: 1, title: 'The Silent River', author_id: 1, royalty_per_sale: 45 },
  { id: 2, title: 'Midnight in Mumbai', author_id: 1, royalty_per_sale: 60 },
  { id: 3, title: 'Code & Coffee', author_id: 2, royalty_per_sale: 75 },
  { id: 4, title: 'Startup Diaries', author_id: 2, royalty_per_sale: 50 },
  { id: 5, title: 'Poetry of Pain', author_id: 2, royalty_per_sale: 30 },
  { id: 6, title: 'Garden of Words', author_id: 3, royalty_per_sale: 40 }
];

const sales = [
  { id: 1, book_id: 1, quantity: 25, sale_date: '2025-01-05' },
  { id: 2, book_id: 1, quantity: 40, sale_date: '2025-01-12' },
  { id: 3, book_id: 2, quantity: 15, sale_date: '2025-01-08' },
  { id: 4, book_id: 3, quantity: 60, sale_date: '2025-01-03' },
  { id: 5, book_id: 3, quantity: 45, sale_date: '2025-01-15' },
  { id: 6, book_id: 4, quantity: 30, sale_date: '2025-01-10' },
  { id: 7, book_id: 5, quantity: 20, sale_date: '2025-01-18' },
  { id: 8, book_id: 6, quantity: 10, sale_date: '2025-01-20' }
];

let withdrawals = [];
let withdrawalIdCounter = 1;

// Utility Functions
function calculateTotalEarnings(authorId) {
  const authorBooks = books.filter(book => book.author_id === authorId);
  let totalEarnings = 0;

  authorBooks.forEach(book => {
    const bookSales = sales.filter(sale => sale.book_id === book.id);
    const totalSold = bookSales.reduce((sum, sale) => sum + sale.quantity, 0);
    totalEarnings += totalSold * book.royalty_per_sale;
  });

  return totalEarnings;
}

function calculateCurrentBalance(authorId) {
  const totalEarnings = calculateTotalEarnings(authorId);
  const authorWithdrawals = withdrawals.filter(w => w.author_id === authorId);
  const totalWithdrawn = authorWithdrawals.reduce((sum, w) => sum + w.amount, 0);
  return totalEarnings - totalWithdrawn;
}

function getAuthorSales(authorId) {
  const authorBooks = books.filter(book => book.author_id === authorId);
  const authorSales = [];

  authorBooks.forEach(book => {
    const bookSales = sales.filter(sale => sale.book_id === book.id);
    bookSales.forEach(sale => {
      authorSales.push({
        book_title: book.title,
        quantity: sale.quantity,
        royalty_earned: sale.quantity * book.royalty_per_sale,
        sale_date: sale.sale_date
      });
    });
  });

  return authorSales.sort((a, b) => new Date(b.sale_date) - new Date(a.sale_date));
}

// Routes

// Health / Root
app.get('/', (req, res) => {
  res.json({
    message: 'Author Royalty API',
    endpoints: [
      'GET /authors',
      'GET /authors/:id',
      'GET /authors/:id/sales',
      'POST /withdrawals',
      'GET /authors/:id/withdrawals'
    ]
  });
});

// 1. GET /authors
app.get('/authors', (req, res) => {
  const authorsWithEarnings = authors.map(author => ({
    id: author.id,
    name: author.name,
    total_earnings: calculateTotalEarnings(author.id),
    current_balance: calculateCurrentBalance(author.id)
  }));

  res.json(authorsWithEarnings);
});

// 2. GET /authors/:id
app.get('/authors/:id', (req, res) => {
  const authorId = parseInt(req.params.id);
  const author = authors.find(a => a.id === authorId);

  if (!author) {
    return res.status(404).json({ error: 'Author not found' });
  }

  const authorBooks = books.filter(book => book.author_id === authorId);
  const booksWithSales = authorBooks.map(book => {
    const bookSales = sales.filter(sale => sale.book_id === book.id);
    const totalSold = bookSales.reduce((sum, sale) => sum + sale.quantity, 0);
    const totalRoyalty = totalSold * book.royalty_per_sale;

    return {
      id: book.id,
      title: book.title,
      royalty_per_sale: book.royalty_per_sale,
      total_sold: totalSold,
      total_royalty: totalRoyalty
    };
  });

  res.json({
    id: author.id,
    name: author.name,
    email: author.email,
    current_balance: calculateCurrentBalance(authorId),
    total_earnings: calculateTotalEarnings(authorId),
    total_books: authorBooks.length,
    books: booksWithSales
  });
});

// 3. GET /authors/:id/sales
app.get('/authors/:id/sales', (req, res) => {
  const authorId = parseInt(req.params.id);
  const author = authors.find(a => a.id === authorId);

  if (!author) {
    return res.status(404).json({ error: 'Author not found' });
  }

  res.json(getAuthorSales(authorId));
});

// 4. POST /withdrawals
app.post('/withdrawals', (req, res) => {
  const { author_id, amount } = req.body;

  const author = authors.find(a => a.id === author_id);
  if (!author) {
    return res.status(404).json({ error: 'Author not found' });
  }

  if (!amount || amount < 500) {
    return res.status(400).json({ error: 'Minimum withdrawal amount is ₹500' });
  }

  const currentBalance = calculateCurrentBalance(author_id);
  if (amount > currentBalance) {
    return res.status(400).json({
      error: `Insufficient balance. Current balance: ₹${currentBalance}`
    });
  }

  const withdrawal = {
    id: withdrawalIdCounter++,
    author_id,
    amount,
    status: 'pending',
    created_at: new Date().toISOString()
  };

  // IMPORTANT: push first
  withdrawals.push(withdrawal);

  const newBalance = calculateCurrentBalance(author_id);

  res.status(201).json({
    id: withdrawal.id,
    author_id: withdrawal.author_id,
    amount: withdrawal.amount,
    status: withdrawal.status,
    created_at: withdrawal.created_at,
    new_balance: newBalance
  });
});

// 5. GET /authors/:id/withdrawals
app.get('/authors/:id/withdrawals', (req, res) => {
  const authorId = parseInt(req.params.id);
  const author = authors.find(a => a.id === authorId);

  if (!author) {
    return res.status(404).json({ error: 'Author not found' });
  }

  const authorWithdrawals = withdrawals
    .filter(w => w.author_id === authorId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  res.json(authorWithdrawals);
});

// Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Test: http://localhost:${PORT}/authors`);
});
