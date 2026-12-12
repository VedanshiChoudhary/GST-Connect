import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API = 'http://localhost:5000/api';
const namePattern = /^[A-Za-z]+(?:\s+[A-Za-z]+)*$/;

export default function Login() {
  const navigate = useNavigate();
  const [page, setPage] = useState('login');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  async function request(endpoint, data) {
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch(`${API}/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Something went wrong.');
      }

      setMessage(result.message);
      return result;
    } catch (error) {
      setMessage(error.message || 'Backend server not connected.');
      return false;
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();

    const result = await request('login', { email, password });

    if (result && result.user) {
      localStorage.setItem('gstUser', JSON.stringify(result.user));
      navigate('/dashboard');
    }
  }

  async function handleSignup(e) {
    e.preventDefault();

    const cleanName = name.trim();

    if (!namePattern.test(cleanName)) {
      setMessage('Name must contain alphabets only. Numbers and special characters are not allowed.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setMessage('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    const success = await request('register', {
      name: cleanName, email, phone, password
    });

    if (success) {
      setPage('login');
      setPassword('');
      setName('');
    }
  }

  async function handleForgot(e) {
    e.preventDefault();

    const success = await request('forgot-password', { email });

    if (success) setPage('newpass');
  }

  async function handleReset(e) {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setMessage('Passwords do not match.');
      return;
    }

    const success = await request('reset-password', {
      email,
      code,
      newPassword
    });

    if (success) {
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setCode('');
      setPage('login');
    }
  }

  const input = (placeholder, value, setter, type = 'text') => (
    <input
      placeholder={placeholder}
      type={type}
      value={value}
      maxLength={type === 'tel' ? 10 : type === 'name' ? 50 : undefined}
      inputMode={type === 'tel' ? 'numeric' : undefined}
      pattern={
        type === 'tel' ? '[6-9][0-9]{9}' :
        type === 'name' ? '[A-Za-z]+( [A-Za-z]+)*' :
        undefined
      }
      onChange={e => {
        const val = type === 'tel'
          ? e.target.value.replace(/\D/g, '').slice(0, 10)
          : type === 'name'
            ? e.target.value.replace(/[^A-Za-z ]/g, '').replace(/\s{2,}/g, ' ')
            : e.target.value;

        setter(val);
      }}
      required
      style={field}
    />
  );

  return (
    <div style={container}>
      <div style={card}>
        <h2 style={{ color: '#102747', textAlign: 'center' }}>
          GST CONNECT
        </h2>

        {message && (
          <p style={{
            background: '#edf2f8',
            padding: 10,
            borderRadius: 5,
            color: '#102747'
          }}>
            {message}
          </p>
        )}

        {page === 'login' && (
          <form onSubmit={handleLogin}>
            <h3>Login to Your Account</h3>
            {input('Email Address', email, setEmail, 'email')}
            {input('Password', password, setPassword, 'password')}
            <button style={btn} disabled={loading}>
              {loading ? 'Please wait...' : 'Login'}
            </button>
            <p onClick={() => {setMessage(''); setPage('forgot');}} style={link}>
              Forgot Password?
            </p>
            <p>
              New user?{' '}
              <span onClick={() => {setMessage(''); setPage('signup');}} style={link}>
                Sign Up
              </span>
            </p>
          </form>
        )}

        {page === 'signup' && (
          <form onSubmit={handleSignup}>
            <h3>Create Account</h3>
            {input('Full Name', name, setName, 'name')}
            {input('Email Address', email, setEmail, 'email')}
            {input('Phone Number', phone, setPhone, 'tel')}
            {input('Create Password', password, setPassword, 'password')}
            <button style={btn} disabled={loading}>
              {loading ? 'Please wait...' : 'Sign Up'}
            </button>
            <p onClick={() => {setMessage(''); setPage('login');}} style={link}>
              Back to Login
            </p>
          </form>
        )}

        {page === 'forgot' && (
          <form onSubmit={handleForgot}>
            <h3>Forgot Password</h3>
            {input('Registered Email', email, setEmail, 'email')}
            <button style={btn} disabled={loading}>
              {loading ? 'Please wait...' : 'Continue'}
            </button>
            <p onClick={() => {setMessage(''); setPage('login');}} style={link}>
              Back to Login
            </p>
          </form>
        )}

        {page === 'newpass' && (
          <form onSubmit={handleReset}>
            <h3>Create New Password</h3>
            {input('Reset Code', code, setCode)}
            {input('New Password', newPassword, setNewPassword, 'password')}
            {input('Confirm New Password', confirmPassword, setConfirmPassword, 'password')}
            <button style={btn} disabled={loading}>
              {loading ? 'Please wait...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

const container = {
  minHeight: '100vh',
  background: '#edf2f8',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  fontFamily: 'Arial'
};

const card = {
  background: 'white',
  padding: 40,
  width: 350,
  borderRadius: 12,
  boxShadow: '0 5px 25px #ccd2dc'
};

const field = {
  width: '100%',
  padding: 12,
  margin: '10px 0',
  boxSizing: 'border-box',
  border: '1px solid #ccc',
  borderRadius: 5
};

const btn = {
  width: '100%',
  padding: 13,
  background: '#102747',
  color: 'white',
  border: 0,
  borderRadius: 5,
  cursor: 'pointer'
};

const link = {
  color: '#1765a5',
  cursor: 'pointer',
  marginTop: 15
};



