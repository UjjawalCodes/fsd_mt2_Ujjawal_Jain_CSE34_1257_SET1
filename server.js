require('dotenv').config({ quiet: true });

const express = require('express');
const path = require('path');
const { connectDB } = require('./db');
const studentsRouter = require('./routes/students');

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api', (req, res) => {
  res.json({
    message: 'Student Management API',
    endpoints: [
      'POST   /api/students',
      'GET    /api/students',
      'GET    /api/students/:id',
      'PUT    /api/students/:id',
      'DELETE /api/students/:id',
    ],
  });
});

app.use('/api/students', studentsRouter);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Student with this roll number already exists' });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON in request body' });
  }

  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    console.error('Make sure MongoDB is running (e.g. brew services start mongodb-community)');
    process.exit(1);
  }
}

start();
