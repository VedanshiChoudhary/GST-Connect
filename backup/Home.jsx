import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

function Home() {
  return (
    <div className="gst-home">
      <header className="gst-header">
        <div className="gst-logo">
          <span>GST</span> CONNECT
          <small>Business Solutions</small>
        </div>

        <nav className="gst-nav">
          <a href="#home">Home</a>
          <a href="#services">Services</a>
          <a href="#about">About Us</a>
          <a href="#contact">Contact</a>
          <Link to="/login" className="login-btn">Login</Link>
          <Link to="/login" className="signup-btn">Sign Up</Link>
        </nav>
      </header>

      <section className="hero" id="home">
        <h1>Welcome to GST Connect</h1>
        <p>Your trusted partner for simple and reliable business solutions.</p>
        <Link to="/login" className="primary-btn">Get Started →</Link>
      </section>

      <section className="services" id="services">
        <h2>Our Services</h2>
        <div className="service-container">
          <div className="service-card">
            <h3>GST Registration</h3>
            <p>Get support with GST registration and business documentation.</p>
          </div>
          <div className="service-card">
            <h3>GST Returns</h3>
            <p>Get assistance with GST return filing and related services.</p>
          </div>
          <div className="service-card">
            <h3>Business Support</h3>
            <p>Reliable support for your business-related requirements.</p>
          </div>
        </div>
      </section>

      <section className="about" id="about">
        <h2>About Us</h2>
        <p>
          GST Connect provides reliable business solutions.
          Our goal is to make business services simple,
          accessible and convenient for our customers.
        </p>
      </section>

      <section className="contact" id="contact">
        <h2>Contact Us</h2>
        <p>Have a question? Send us a message.</p>

        <form className="contact-form" onSubmit={async (e) => {
          e.preventDefault();
          const form = e.target;
          const data = {
            name: form.elements.name.value,
            email: form.elements.email.value,
            phone: form.elements.phone.value,
            message: form.elements.message.value
          };

          try {
            const response = await fetch('http://localhost:5000/api/contact', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(data)
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message);
            alert(result.message);
            form.reset();
          } catch (error) {
            alert('Backend connection failed: ' + error.message);
          }
        }}>
          <input name="name" placeholder="Your Name" required />
          <input name="email" type="email" placeholder="Your Email" required />
          <input name="phone" type="tel" placeholder="Phone Number" />
          <textarea name="message" placeholder="Write your message..." rows="4" required />
          <button type="submit">Send Message</button>
        </form>
      </section>

      <footer className="gst-footer">
        <p>© 2026 GST Connect. All Rights Reserved.</p>
      </footer>
    </div>
  );
}

export default Home;
