import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

function Home() {
  const services = [
    { icon: '▤', title: 'GST Registration', description: 'Get guidance for GST registration and essential business documentation.' },
    { icon: '▣', title: 'GST Return Filing', description: 'Organise your GSTR-1 and GSTR-3B filing information in one place.' },
    { icon: '₹', title: 'Tax & Payments', description: 'Review tax summaries and explore the challan payment workflow.' },
    { icon: '▥', title: 'Business Profile', description: 'Keep your business information organised and accessible.' },
    { icon: '◷', title: 'Return History', description: 'View your saved return records and filing activity.' },
    { icon: '✦', title: 'Customer Support', description: 'Find help with common GST and account-related questions.' }
  ];

  async function handleContact(e) {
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
      if (!response.ok) throw new Error(result.message || 'Unable to send message.');
      alert(result.message || 'Your message has been submitted.');
      form.reset();
    } catch (error) {
      alert('Backend connection failed: ' + error.message);
    }
  }

  return (
    <main className="gst-home">
      <header className="gst-header">
        <Link to="/" className="gst-brand">
          <span className="brand-mark">G</span>
          <span className="brand-copy">
            <strong>GST CONNECT</strong>
            <small>BUSINESS SOLUTIONS</small>
          </span>
        </Link>

        <nav className="gst-nav">
          <a href="#home">Home</a>
          <a href="#services">Services</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
          <Link to="/login" className="nav-login">Login</Link>
          <Link to="/login" className="nav-signup">Get Started <span>→</span></Link>
        </nav>
      </header>

      <section className="hero" id="home">
        <div className="hero-content">
          <div className="eyebrow"><span className="eyebrow-dot"></span> YOUR BUSINESS, SIMPLIFIED</div>
          <h1>Manage your GST.<br /><span>Focus on your business.</span></h1>
          <p className="hero-description">
            A simpler way to organise your GST services, business details
            and return information — all from one convenient platform.
          </p>
          <div className="hero-actions">
            <Link to="/login" className="primary-btn">Explore Your Dashboard <span>→</span></Link>
            <a href="#services" className="secondary-btn">Explore Services</a>
          </div>
          <div className="hero-note">
            <span>✓</span> One platform for your business information
            <span className="note-separator">•</span>
            Simple and organised
          </div>
        </div>

        <div className="hero-visual" aria-label="Illustration of a GST business dashboard">
          <div className="visual-glow"></div>
          <div className="dashboard-preview">
            <div className="preview-top">
              <div className="preview-brand"><span>G</span> GST CONNECT</div>
              <div className="preview-avatar">BC</div>
            </div>
            <div className="preview-welcome">
              <small>BUSINESS OVERVIEW</small>
              <h3>Your workspace</h3>
              <p>Everything organised in one place.</p>
            </div>
            <div className="preview-stats">
              <div className="preview-stat">
                <span className="stat-icon blue">▤</span>
                <small>GST SERVICES</small>
                <strong>Explore</strong>
                <span className="stat-caption">Available services</span>
              </div>
              <div className="preview-stat">
                <span className="stat-icon gold">₹</span>
                <small>RETURNS</small>
                <strong>Manage</strong>
                <span className="stat-caption">Filing workspace</span>
              </div>
            </div>
            <div className="preview-task">
              <div className="task-heading">
                <strong>Quick access</strong>
                <span>YOUR WORKSPACE</span>
              </div>
              <div className="task-row"><span className="task-symbol">▣</span><span>Business profile</span><b>→</b></div>
              <div className="task-row"><span className="task-symbol">▤</span><span>Return filing</span><b>→</b></div>
              <div className="task-row"><span className="task-symbol">◷</span><span>Return history</span><b>→</b></div>
            </div>
          </div>
          <div className="floating-label"><span>✓</span> Organised business workspace</div>
        </div>
      </section>

      <section className="trust-strip">
        <div><strong>01</strong><span>Simple navigation</span></div>
        <div><strong>02</strong><span>Business information</span></div>
        <div><strong>03</strong><span>GST service workspace</span></div>
      </section>

      <section className="services section-wrap" id="services">
        <div className="section-heading">
          <span className="section-kicker">WHAT WE OFFER</span>
          <h2>Everything your business needs</h2>
          <p>Explore the tools and information available through GST Connect.</p>
        </div>
        <div className="service-container">
          {services.map((service, index) => (
            <article className="service-card" key={service.title}>
              <div className={`service-icon service-icon-${index + 1}`}>{service.icon}</div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <Link to="/login" className="service-link">Explore service <span>→</span></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="about" id="about">
        <div className="about-inner">
          <div className="about-symbol">G<span>+</span></div>
          <div>
            <span className="section-kicker">ABOUT GST CONNECT</span>
            <h2>A more organised way to manage business services.</h2>
            <p>
              GST Connect is designed to bring useful GST-related tools and
              business information together in one accessible workspace.
              Our goal is to make everyday business tasks easier to organise
              and understand.
            </p>
            <Link to="/login" className="about-link">Get started <span>→</span></Link>
          </div>
        </div>
      </section>

      <section className="contact section-wrap" id="contact">
        <div className="section-heading">
          <span className="section-kicker">WE'RE HERE TO HELP</span>
          <h2>Let's connect</h2>
          <p>Have a question? Send our team a message.</p>
        </div>
        <form className="contact-form" onSubmit={handleContact}>
          <div className="contact-fields">
            <input name="name" placeholder="Your full name" required />
            <input name="email" type="email" placeholder="Your email address" required />
          </div>
          <input name="phone" type="tel" placeholder="Phone number (optional)" />
          <textarea name="message" placeholder="How can we help you?" rows="4" required />
          <button type="submit">Send Message <span>→</span></button>
        </form>
      </section>

      <footer className="gst-footer">
        <Link to="/" className="footer-brand"><span>G</span> GST CONNECT</Link>
        <p>Business services, made simpler.</p>
        <div className="footer-bottom">
          <span>© 2026 GST Connect. All rights reserved.</span>
          <span>Designed for better business organisation.</span>
        </div>
      </footer>
    </main>
  );
}

export default Home;
