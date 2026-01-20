const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const jwt = require('jsonwebtoken');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Load configuration
const config = JSON.parse(fs.readFileSync('./config.json', 'utf8'));

// Middleware
app.use(cors());
app.use(express.json());

// Database setup
const db = new sqlite3.Database('./clinic.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
  }
});

// Create appointments table if it doesn't exist
db.run(`CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  patientName TEXT NOT NULL,
  doctorName TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  createdAt TEXT NOT NULL
)`, (err) => {
  if (err) {
    console.error('Error creating table:', err.message);
  } else {
    console.log('Appointments table ready.');
  }
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, config.jwtSecret, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Routes
// Login endpoint
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  if (username === config.credentials.username && password === config.credentials.password) {
    const token = jwt.sign(
      { username: username },
      config.jwtSecret,
      { expiresIn: '24h' }
    );
    res.json({ token, username });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Get all appointments (protected)
app.get('/api/appointments', authenticateToken, (req, res) => {
  const sql = 'SELECT * FROM appointments ORDER BY date, time';
  db.all(sql, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: 'Failed to retrieve appointments' });
    } else {
      res.json(rows);
    }
  });
});

// Add new appointment (protected)
app.post('/api/appointments', authenticateToken, (req, res) => {
  const { patientName, doctorName, date, time } = req.body;
  
  if (!patientName || !doctorName || !date || !time) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const id = Date.now().toString();
  const createdAt = new Date().toISOString();
  
  const sql = `INSERT INTO appointments (id, patientName, doctorName, date, time, createdAt) 
               VALUES (?, ?, ?, ?, ?, ?)`;
  
  db.run(sql, [id, patientName, doctorName, date, time, createdAt], function(err) {
    if (err) {
      res.status(500).json({ error: 'Failed to create appointment' });
    } else {
      const newAppointment = {
        id,
        patientName,
        doctorName,
        date,
        time,
        createdAt
      };
      res.status(201).json(newAppointment);
    }
  });
});

// Update appointment (protected)
app.put('/api/appointments/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { patientName, doctorName, date, time } = req.body;
  
  if (!patientName || !doctorName || !date || !time) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const sql = `UPDATE appointments 
               SET patientName = ?, doctorName = ?, date = ?, time = ?
               WHERE id = ?`;
  
  db.run(sql, [patientName, doctorName, date, time, id], function(err) {
    if (err) {
      res.status(500).json({ error: 'Failed to update appointment' });
    } else if (this.changes === 0) {
      res.status(404).json({ error: 'Appointment not found' });
    } else {
      const updatedAppointment = {
        id,
        patientName,
        doctorName,
        date,
        time,
        createdAt: new Date().toISOString()
      };
      res.json(updatedAppointment);
    }
  });
});

// Delete appointment by id (protected)
app.delete('/api/appointments/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  
  const sql = 'DELETE FROM appointments WHERE id = ?';
  
  db.run(sql, [id], function(err) {
    if (err) {
      res.status(500).json({ error: 'Failed to delete appointment' });
    } else if (this.changes === 0) {
      res.status(404).json({ error: 'Appointment not found' });
    } else {
      res.json({ message: 'Appointment deleted successfully' });
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Login credentials: username="${config.credentials.username}", password="${config.credentials.password}"`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed.');
    }
    process.exit(0);
  });
});
