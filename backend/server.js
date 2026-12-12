import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { randomBytes, scrypt as scryptCallback, timingSafeEqual, randomInt } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
const app = express();

app.use(cors());
app.use(express.json());

const User = mongoose.model('User', new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, required: true },
  salt: { type: String, required: true },
  hash: { type: String, required: true }
}, { timestamps: true }));

const Contact = mongoose.model('Contact', new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  message: String
}, { timestamps: true }));

const GstReturn = mongoose.model('GstReturn', new mongoose.Schema({
  userId: String,
  gstin: String,
  returnType: String,
  period: String,
  status: { type: String, default: 'Pending' },
  amount: { type: Number, default: 0 }
}, { timestamps: true }));

const resetCodes = new Map();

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

const validName = name => /^[A-Za-z]+(?:\s+[A-Za-z]+)*$/.test(String(name || '').trim());
const validEmail = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());

app.get('/', (req, res) => {
  res.json({
    message: 'GST Connect Backend is running successfully!',
    database: 'MongoDB'
  });
});

// REGISTER
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();

    if (!validName(cleanName))
      return res.status(400).json({ message: 'Name must contain alphabets only.' });

    if (!cleanEmail || !phone || !password)
      return res.status(400).json({ message: 'Please fill all fields.' });

    if (!validEmail(cleanEmail))
      return res.status(400).json({ message: 'Enter a valid email address.' });

    if (!/^[6-9]\d{9}$/.test(String(phone)))
      return res.status(400).json({ message: 'Enter a valid 10-digit Indian mobile number.' });

    if (String(password).length < 8)
      return res.status(400).json({ message: 'Password must contain at least 8 characters.' });

    if (await User.findOne({ email: cleanEmail }))
      return res.status(409).json({ message: 'Email already registered. Please login.' });

    const { salt, hash } = await hashPassword(String(password));
    await User.create({ name: cleanName, email: cleanEmail, phone: String(phone), salt, hash });

    res.status(201).json({ message: 'Account created successfully! Please login.' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
});

// LOGIN
app.post('/api/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const user = await User.findOne({ email });

    if (!user || !(await verifyPassword(password, user.salt, user.hash)))
      return res.status(401).json({ message: 'Invalid email or password.' });

    res.json({
      message: 'Login successful!',
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed. Please try again.' });
  }
});

// GET ALL USERS
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find().select('-salt -hash');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Could not fetch users.' });
  }
});

// GET ONE USER
app.get('/api/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-salt -hash');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: 'Invalid user ID.' });
  }
});

// UPDATE USER
app.put('/api/users/:id', async (req, res) => {
  try {
    const { name, phone } = req.body;
    if (name !== undefined && !validName(name))
      return res.status(400).json({ message: 'Name must contain alphabets only.' });
    if (phone !== undefined && !/^[6-9]\d{9}$/.test(String(phone)))
      return res.status(400).json({ message: 'Invalid phone number.' });

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { ...(name !== undefined && { name: String(name).trim() }),
        ...(phone !== undefined && { phone: String(phone) }) },
      { new: true, runValidators: true }
    ).select('-salt -hash');

    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ message: 'User updated successfully.', user });
  } catch (error) {
    res.status(400).json({ message: 'Could not update user.' });
  }
});

// DELETE USER
app.delete('/api/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ message: 'User deleted successfully.' });
  } catch (error) {
    res.status(400).json({ message: 'Invalid user ID.' });
  }
});

// FORGOT PASSWORD
app.post('/api/forgot-password', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!await User.findOne({ email }))
      return res.status(404).json({ message: 'Email address not found.' });

    const code = String(randomInt(100000, 999999));
    resetCodes.set(email, { code, expires: Date.now() + 10 * 60 * 1000 });
    console.log(`Demo reset code for ${email}: ${code}`);
    res.json({ message: 'Demo reset code generated. Check the backend terminal.' });
  } catch (error) {
    res.status(500).json({ message: 'Could not generate reset code.' });
  }
});

// RESET PASSWORD
app.post('/api/reset-password', async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    const cleanEmail = String(email || '').trim().toLowerCase();
    const savedCode = resetCodes.get(cleanEmail);

    if (!savedCode || savedCode.code !== String(code) || Date.now() > savedCode.expires)
      return res.status(400).json({ message: 'Invalid or expired reset code.' });

    if (!newPassword || String(newPassword).length < 8)
      return res.status(400).json({ message: 'New password must contain at least 8 characters.' });

    const user = await User.findOne({ email: cleanEmail });
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const { salt, hash } = await hashPassword(String(newPassword));
    user.salt = salt;
    user.hash = hash;
    await user.save();
    resetCodes.delete(cleanEmail);

    res.json({ message: 'Password updated successfully. Please login.' });
  } catch (error) {
    res.status(500).json({ message: 'Could not update password.' });
  }
});

// CONTACT
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone = '', message } = req.body;
    if (!name || !email || !message)
      return res.status(400).json({ message: 'Please fill name, email and message.' });
    if (!validEmail(email))
      return res.status(400).json({ message: 'Enter a valid email.' });
    if (phone && !/^[6-9]\d{9}$/.test(String(phone)))
      return res.status(400).json({ message: 'Enter a valid mobile number.' });

    await Contact.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone),
      message: String(message).trim()
    });
    res.status(201).json({ message: 'Your message has been saved successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Could not save your message.' });
  }
});

// GST RETURNS: CREATE
app.post('/api/returns', async (req, res) => {
  try {
    const record = await GstReturn.create(req.body);
    res.status(201).json({ message: 'GST return saved successfully.', record });
  } catch (error) {
    res.status(400).json({ message: 'Could not save GST return.' });
  }
});

// GST RETURNS: READ
app.get('/api/returns', async (req, res) => {
  try {
    const filter = req.query.userId ? { userId: req.query.userId } : {};
    res.json(await GstReturn.find(filter).sort({ createdAt: -1 }));
  } catch (error) {
    res.status(500).json({ message: 'Could not fetch GST returns.' });
  }
});

// GST RETURNS: UPDATE
app.put('/api/returns/:id', async (req, res) => {
  try {
    const record = await GstReturn.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });
    if (!record) return res.status(404).json({ message: 'GST return not found.' });
    res.json({ message: 'GST return updated.', record });
  } catch (error) {
    res.status(400).json({ message: 'Could not update GST return.' });
  }
});

// GST RETURNS: DELETE
app.delete('/api/returns/:id', async (req, res) => {
  try {
    const record = await GstReturn.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ message: 'GST return not found.' });
    res.json({ message: 'GST return deleted.' });
  } catch (error) {
    res.status(400).json({ message: 'Could not delete GST return.' });
  }
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected successfully!');
    console.log('Database:', mongoose.connection.name);
    app.listen(PORT, () => console.log(`GST Connect backend running at http://localhost:${PORT}`));
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
}

import 'dotenv/config';
startServer();
