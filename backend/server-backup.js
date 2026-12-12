
import express from 'express';
import cors from 'cors';
import { randomInt, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const app = express();
const scrypt = promisify(scryptCallback);

app.use(cors());
app.use(express.json());

const users = [];
const resetCodes = new Map();

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = await scrypt(password, salt, 64);
  return { salt, hash: hash.toString('hex') };
}

async function verifyPassword(password, salt, storedHash) {
  const hash = await scrypt(password, salt, 64);
  return timingSafeEqual(hash, Buffer.from(storedHash, 'hex'));
}

app.get('/', (req, res) => {
  res.json({ message: 'GST Connect Backend is running successfully!' });
});

// Register
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    if (!name || !normalizedEmail || !password) {
      return res.status(400).json({ message: 'All required fields must be filled.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    }

    if (users.some(user => user.email === normalizedEmail)) {
      return res.status(409).json({ message: 'Email already registered.' });
    }

    const credentials = await hashPassword(password);

    users.push({
      name,
      email: normalizedEmail,
      phone,
      ...credentials
    });

    res.json({ message: 'Registration successful! Please login.' });
  } catch {
    res.status(500).json({ message: 'Registration failed.' });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    const user = users.find(user => user.email === normalizedEmail);

    if (!user || !(await verifyPassword(password || '', user.salt, user.hash))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    res.json({
      message: 'Login successful!',
      user: { name: user.name, email: user.email }
    });
  } catch {
    res.status(500).json({ message: 'Login failed.' });
  }
});

// Forgot password - demo reset code
app.post('/api/forgot-password', (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  const user = users.find(user => user.email === email);

  if (!user) {
    return res.status(404).json({ message: 'Email is not registered.' });
  }

  const code = String(randomInt(100000, 1000000));

  resetCodes.set(email, {
    code,
    expires: Date.now() + 10 * 60 * 1000
  });

  // Demo only: code appears in backend terminal
  console.log(`Demo password reset code for ${email}: ${code}`);

  res.json({
    message: 'Reset code generated. Check the backend terminal for the demo code.'
  });
});

// Reset password
app.post('/api/reset-password', async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    const normalizedEmail = email?.trim().toLowerCase();

    const savedCode = resetCodes.get(normalizedEmail);
    const user = users.find(user => user.email === normalizedEmail);

    if (!user || !savedCode ||
        savedCode.code !== code ||
        Date.now() > savedCode.expires) {
      return res.status(400).json({
        message: 'Invalid or expired reset code.'
      });
    }

    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters.'
      });
    }

    const credentials = await hashPassword(newPassword);
    user.salt = credentials.salt;
    user.hash = credentials.hash;

    resetCodes.delete(normalizedEmail);

    res.json({ message: 'Password updated successfully! Please login.' });
  } catch {
    res.status(500).json({ message: 'Password reset failed.' });
  }
});

// Contact
app.post('/api/contact', (req, res) => {
  const { name, email, phone, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({
      message: 'Please provide name, email and message.'
    });
  }

  console.log('New contact message:', { name, email, phone, message });

  res.json({ message: 'Your message was received successfully!' });
});

app.listen(5000, () => {
  console.log('GST Backend running at http://localhost:5000');
});
