const express = require('express');
const path = require('path');
const fs = require('fs');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const DATA_DIR = path.resolve(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'database.sqlite');

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'clinic123', 10);
const SESSION_SECRET = process.env.SESSION_SECRET || 'clinic-backend-secret';

app.set('trust proxy', 1);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    },
  })
);

function ensureDataDirectory() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function openDatabase() {
  ensureDataDirectory();
  return new sqlite3.Database(DB_PATH);
}

function initDatabase() {
  const db = openDatabase();

  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS appointments (
        id TEXT PRIMARY KEY,
        firstName TEXT NOT NULL,
        lastName TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        studentId TEXT,
        dateOfBirth TEXT,
        appointmentType TEXT NOT NULL,
        preferredDate TEXT NOT NULL,
        preferredTime TEXT NOT NULL,
        reason TEXT,
        insurance TEXT,
        status TEXT NOT NULL,
        createdAt TEXT NOT NULL
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS patients (
        id TEXT PRIMARY KEY,
        firstName TEXT NOT NULL,
        lastName TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        phone TEXT NOT NULL,
        studentId TEXT,
        dateOfBirth TEXT,
        createdAt TEXT NOT NULL
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS staff (
        id TEXT PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        passwordHash TEXT NOT NULL,
        role TEXT NOT NULL,
        email TEXT NOT NULL,
        createdAt TEXT NOT NULL
      )
    `);

    db.get(`SELECT COUNT(*) AS count FROM staff WHERE username = ?`, [ADMIN_USERNAME], (err, row) => {
      if (!err && row && row.count === 0) {
        db.run(
          `INSERT INTO staff (id, username, passwordHash, role, email, createdAt) VALUES (?, ?, ?, ?, ?, ?)`,
          [`staff_${Date.now()}`, ADMIN_USERNAME, ADMIN_PASSWORD_HASH, 'admin', 'admin@clinic.local', new Date().toISOString()]
        );
      }
      db.close();
    });
  });
}

function requireAdmin(req, res, next) {
  if (req.session && req.session.admin) {
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized access' });
}

initDatabase();

app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const db = openDatabase();
  db.get(`SELECT passwordHash FROM staff WHERE username = ?`, [username], async (err, row) => {
    if (err || !row) {
      db.close();
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const passwordValid = await bcrypt.compare(password, row.passwordHash);
    if (passwordValid) {
      req.session.admin = true;
      db.close();
      return res.json({ success: true });
    }

    db.close();
    return res.status(401).json({ error: 'Invalid username or password.' });
  });
});

app.post('/api/admin/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed.' });
    }
    res.clearCookie('connect.sid');
    return res.json({ success: true });
  });
});

app.get('/api/admin/status', (req, res) => {
  return res.json({ loggedIn: !!(req.session && req.session.admin) });
});

app.get('/api/admin/appointments', requireAdmin, (req, res) => {
  const db = openDatabase();
  db.all(`SELECT * FROM appointments ORDER BY createdAt DESC`, [], (err, rows) => {
    db.close();
    if (err) {
      return res.status(500).json({ error: 'Unable to read appointments.' });
    }
    return res.json({ appointments: rows });
  });
});

app.post('/api/appointments', (req, res) => {
  const {
    firstName,
    lastName,
    email,
    phone,
    studentId,
    dateOfBirth,
    appointmentType,
    preferredDate,
    preferredTime,
    reason,
    insurance,
  } = req.body;

  if (!firstName || !lastName || !email || !phone || !appointmentType || !preferredDate || !preferredTime) {
    return res.status(400).json({ error: 'Please complete all required fields.' });
  }

  const appointment = {
    id: `appt_${Date.now()}`,
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: email.trim(),
    phone: phone.trim(),
    studentId: studentId ? studentId.trim() : '',
    dateOfBirth: dateOfBirth || '',
    appointmentType: appointmentType.trim(),
    preferredDate,
    preferredTime,
    reason: reason ? reason.trim() : '',
    insurance: insurance ? insurance.trim() : '',
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  const db = openDatabase();
  db.serialize(() => {
    db.run(
      `INSERT INTO appointments (id, firstName, lastName, email, phone, studentId, dateOfBirth, appointmentType, preferredDate, preferredTime, reason, insurance, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        appointment.id,
        appointment.firstName,
        appointment.lastName,
        appointment.email,
        appointment.phone,
        appointment.studentId,
        appointment.dateOfBirth,
        appointment.appointmentType,
        appointment.preferredDate,
        appointment.preferredTime,
        appointment.reason,
        appointment.insurance,
        appointment.status,
        appointment.createdAt,
      ],
      (err) => {
        if (err) {
          db.close();
          return res.status(500).json({ error: 'Unable to save appointment request.' });
        }

        db.run(
          `INSERT OR IGNORE INTO patients (id, firstName, lastName, email, phone, studentId, dateOfBirth, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            `patient_${Date.now()}`,
            appointment.firstName,
            appointment.lastName,
            appointment.email,
            appointment.phone,
            appointment.studentId,
            appointment.dateOfBirth,
            new Date().toISOString(),
          ],
          (patientErr) => {
            db.close();
            if (patientErr) {
              return res.status(500).json({ error: 'Unable to save patient record.' });
            }
            return res.json({ success: true, appointment });
          }
        );
      }
    );
  });
});

app.get('/api/admin/patients', requireAdmin, (req, res) => {
  const db = openDatabase();
  db.all(`SELECT * FROM patients ORDER BY createdAt DESC`, [], (err, rows) => {
    db.close();
    if (err) {
      return res.status(500).json({ error: 'Unable to read patient records.' });
    }
    return res.json({ patients: rows });
  });
});

app.get('/api/admin/staff', requireAdmin, (req, res) => {
  const db = openDatabase();
  db.all(`SELECT id, username, role, email, createdAt FROM staff ORDER BY username`, [], (err, rows) => {
    db.close();
    if (err) {
      return res.status(500).json({ error: 'Unable to read staff records.' });
    }
    return res.json({ staff: rows });
  });
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

app.use(express.static(path.join(__dirname)));

app.use((req, res) => {
  res.status(404).send('Page not found');
});

app.listen(PORT, HOST, () => {
  console.log(`Server is running on http://${HOST}:${PORT}`);
});
