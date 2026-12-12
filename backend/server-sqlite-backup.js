import express from 'express';
import cors from 'cors';
import initSqlJs from 'sql.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, scrypt as scryptCallback, timingSafeEqual, randomInt } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
const app = express();

app.use(cors());
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'gst-connect.sqlite');

const SQL = await initSqlJs();
const db = fs.existsSync(dbPath)
  ? new SQL.Database(fs.readFileSync(dbPath))
  : new SQL.Database();

db.run(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  salt TEXT NOT NULL,
  hash TEXT NOT NULL
)`);

db.run(`CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  message TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
)`);

function saveDatabase() {
  fs.writeFileSync(dbPath, Buffer.from(db.export()));
}

function findUser(email) {
  const statement = db.prepare('SELECT * FROM users WHERE email = ?');
  statement.bind([email]);
  const user = statement.step() ? statement.getAsObject() : null;
  statement.free();
  return user;
}

async function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const result = await scrypt(password, salt, 64);
  return { salt, hash: Buffer.from(result).toString('hex') };
}

async function verifyPassword(password, salt, storedHash) {
  const result = await scrypt(password, salt, 64);
  const actual = Buffer.from(result);
  const expected = Buffer.from(storedHash, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

const resetCodes = new Map();

app.get('/', (req, res) => {
  res.json({
    message: 'GST Connect Backend is running successfully!',
    database: 'SQLite connected'
  });
});

app.post('/api/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    const cleanEmail = String(email || '').trim().toLowerCase();

    const cleanName = String(name || '').trim();

    if (!cleanName || !/^[A-Za-z]+(?:\s+[A-Za-z]+)*$/.test(cleanName)) {
      return res.status(400).json({ message: 'Name must contain alphabets only.' });
    }

    if (!cleanEmail || !phone || !password) {
      return res.status(400).json({ message: 'Please fill all fields.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ message: 'Enter a valid email address.' });
    }
    if (!/^[6-9]\d{9}$/.test(String(phone))) {
      return res.status(400).json({ message: 'Enter a valid 10-digit Indian mobile number.' });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ message: 'Password must contain at least 8 characters.' });
    }
    if (findUser(cleanEmail)) {
      return res.status(409).json({ message: 'Email already registered. Please login.' });
    }

    const { salt, hash } = await hashPassword(String(password));
    db.run(
      'INSERT INTO users (name, email, phone, salt, hash) VALUES (?, ?, ?, ?, ?)',
      [cleanName, cleanEmail, String(phone), salt, hash]
    );
    saveDatabase();

    res.status(201).json({ message: 'Account created successfully! Please login.' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = String(email || '').trim().toLowerCase();
    const user = findUser(cleanEmail);

    if (!user || !(await verifyPassword(String(password || ''), user.salt, user.hash))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    res.json({ message: 'Login successful!', user: { name: user.name, email: user.email } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed. Please try again.' });
  }
});

app.post('/api/forgot-password', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!findUser(email)) {
    return res.status(404).json({ message: 'Email address not found.' });
  }

  const code = String(randomInt(100000, 999999));
  resetCodes.set(email, { code, expires: Date.now() + 10 * 60 * 1000 });
  console.log(`Demo reset code for ${email}: ${code}`);
  res.json({ message: 'Demo reset code generated. Check the backend terminal.' });
});

app.post('/api/reset-password', async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    const cleanEmail = String(email || '').trim().toLowerCase();
    const savedCode = resetCodes.get(cleanEmail);

    if (!savedCode || savedCode.code !== String(code) || Date.now() > savedCode.expires) {
      return res.status(400).json({ message: 'Invalid or expired reset code.' });
    }
    if (!newPassword || String(newPassword).length < 8) {
      return res.status(400).json({ message: 'New password must contain at least 8 characters.' });
    }

    const user = findUser(cleanEmail);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const { salt, hash } = await hashPassword(String(newPassword));
    db.run('UPDATE users SET salt = ?, hash = ? WHERE email = ?', [salt, hash, cleanEmail]);
    saveDatabase();
    resetCodes.delete(cleanEmail);

    res.json({ message: 'Password updated successfully. Please login.' });
  } catch (error) {
    console.error('Reset error:', error);
    res.status(500).json({ message: 'Could not update password.' });
  }
});

app.post('/api/contact', (req, res) => {
  try {
    const { name, email, phone = '', message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Please fill name, email and message.' });
    }
    if (phone && !/^[6-9]\d{9}$/.test(String(phone))) {
      return res.status(400).json({ message: 'Enter a valid 10-digit Indian mobile number.' });
    }

    db.run(
      'INSERT INTO contacts (name, email, phone, message) VALUES (?, ?, ?, ?)',
      [String(name).trim(), String(email).trim().toLowerCase(), String(phone), String(message).trim()]
    );
    saveDatabase();

    res.status(201).json({ message: 'Your message has been saved successfully.' });
  } catch (error) {
    console.error('Contact error:', error);
    res.status(500).json({ message: 'Could not save your message.' });
  }
});

saveDatabase();

app.listen(5000, () => {
  console.log('GST Connect backend running at http://localhost:5000');
  console.log('SQLite database connected:', dbPath);
});
