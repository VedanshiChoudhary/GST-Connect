import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const sections = [
  ['overview', 'Overview', '⌂'],
  ['profile', 'Business Profile', '▣'],
  ['registration', 'GST Registration', '＋'],
  ['gstr1', 'GSTR-1 Returns', '▤'],
  ['gstr3b', 'GSTR-3B Returns', '▤'],
  ['payments', 'Payments & Challan', '₹'],
  ['history', 'My Returns', '◷'],
  ['support', 'Help & Support', '?']
];

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [active, setActive] = useState('overview');
  const [profile, setProfile] = useState({
    businessName: '',
    gstin: '',
    pan: '',
    businessType: '',
    address: ''
  });
  const [returns, setReturns] = useState([]);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      const savedUser = JSON.parse(localStorage.getItem('gstUser') || 'null');
      if (!savedUser) {
        navigate('/login');
        return;
      }
      setUser(savedUser);

      const savedProfile = JSON.parse(localStorage.getItem('gstBusinessProfile') || 'null');
      if (savedProfile) setProfile(savedProfile);

      const savedReturns = JSON.parse(localStorage.getItem('gstReturns') || '[]');
      setReturns(savedReturns);
    } catch {
      navigate('/login');
    }
  }, [navigate]);

  function logout() {
    localStorage.removeItem('gstUser');
    navigate('/login');
  }

  function saveProfile(e) {
    e.preventDefault();
    localStorage.setItem('gstBusinessProfile', JSON.stringify(profile));
    setNotice('Business profile saved successfully.');
  }

  function saveReturn(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const item = {
      id: Date.now(),
      type: active === 'gstr1' ? 'GSTR-1' : 'GSTR-3B',
      period: form.get('period'),
      amount: form.get('amount') || '0',
      status: 'Draft'
    };
    const updated = [item, ...returns];
    setReturns(updated);
    localStorage.setItem('gstReturns', JSON.stringify(updated));
    setNotice(`${item.type} draft saved successfully.`);
    e.currentTarget.reset();
  }

  function createChallan() {
    setNotice('Demo challan created. No real payment has been made.');
  }

  if (!user) return <div className="dash-loading">Loading GST CONNECT...</div>;

  const title = sections.find(item => item[0] === active)?.[1] || 'Dashboard';

  return (
    <div className="dashboard-shell">
      <aside className="dash-sidebar">
        <div className="dash-brand">
          <span className="brand-symbol">G</span>
          <div><strong>GST CONNECT</strong><small>BUSINESS PORTAL</small></div>
        </div>

        <div className="side-caption">WORKSPACE</div>
        <nav className="dash-nav">
          {sections.map(([id, label, symbol]) => (
            <button key={id} className={active === id ? 'active' : ''} onClick={() => { setActive(id); setNotice(''); }}>
              <span>{symbol}</span>{label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="secure-note">● Secure business workspace</div>
          <button className="logout-button" onClick={logout}>↪ &nbsp; Logout</button>
        </div>
      </aside>

      <main className="dash-main">
        <header className="dash-topbar">
          <div>
            <div className="breadcrumb">GST CONNECT / WORKSPACE</div>
            <h2>{title}</h2>
          </div>
          <div className="user-chip">
            <div className="user-avatar">{user.name?.charAt(0)?.toUpperCase() || 'U'}</div>
            <div><strong>{user.name}</strong><small>{user.email}</small></div>
          </div>
        </header>

        <div className="dash-content">
          {notice && <div className="dash-notice">{notice}</div>}

          {active === 'overview' && <>
            <section className="welcome-banner">
              <div>
                <span className="eyebrow">YOUR GST WORKSPACE</span>
                <h1>Welcome back, {user.name}!</h1>
                <p>Manage your business information, GST returns and payment records from one place.</p>
                <button onClick={() => setActive('profile')}>Complete Business Profile →</button>
              </div>
              <div className="welcome-art">GST<span>+</span></div>
            </section>

            <div className="section-heading"><div><h3>Workspace Overview</h3><p>Your account at a glance</p></div></div>
            <div className="stats-grid">
              <div className="stat-card"><span>Business Profile</span><strong>{profile.businessName ? 'Completed' : 'Pending'}</strong><small>Profile status</small></div>
              <div className="stat-card"><span>Saved Returns</span><strong>{returns.length}</strong><small>Draft records</small></div>
              <div className="stat-card"><span>GSTIN</span><strong className="small-stat">{profile.gstin || 'Not added'}</strong><small>Business identification</small></div>
              <div className="stat-card"><span>Account</span><strong>Active</strong><small>GST CONNECT account</small></div>
            </div>

            <div className="section-heading"><div><h3>Quick Actions</h3><p>Choose what you want to do next</p></div></div>
            <div className="quick-grid">
              {[
                ['Business Profile', 'Add or update your business details', 'profile'],
                ['Prepare GSTR-1', 'Enter outward supply details', 'gstr1'],
                ['Prepare GSTR-3B', 'Prepare your tax summary', 'gstr3b'],
                ['View Return History', 'See your saved return records', 'history']
              ].map(([name, desc, id]) => <button className="quick-card" key={id} onClick={() => setActive(id)}><strong>{name} ↗</strong><span>{desc}</span></button>)}
            </div>

            <div className="info-panel"><strong>Important</strong><p>This is a demonstration GST management portal. Return preparation and challan features here do not submit returns or transfer payments to the GST Portal.</p></div>
          </>}

          {active === 'profile' && <section className="content-panel">
            <h3>Business Information</h3><p className="panel-subtitle">Add your business details to organise your GST workspace.</p>
            <form className="dash-form" onSubmit={saveProfile}>
              <label>Business / Trade Name<input value={profile.businessName} onChange={e => setProfile({...profile, businessName:e.target.value})} placeholder="Enter business name" required /></label>
              <label>GSTIN<input value={profile.gstin} onChange={e => setProfile({...profile, gstin:e.target.value.toUpperCase()})} maxLength="15" placeholder="15-character GSTIN" /></label>
              <label>PAN Number<input value={profile.pan} onChange={e => setProfile({...profile, pan:e.target.value.toUpperCase()})} maxLength="10" placeholder="Enter PAN" /></label>
              <label>Business Type<select value={profile.businessType} onChange={e => setProfile({...profile, businessType:e.target.value})}><option value="">Select business type</option><option>Proprietorship</option><option>Partnership</option><option>Private Limited Company</option><option>LLP</option><option>Other</option></select></label>
              <label className="full-field">Business Address<textarea value={profile.address} onChange={e => setProfile({...profile,address:e.target.value})} placeholder="Enter business address" /></label>
              <button className="primary-button">Save Business Profile</button>
            </form>
          </section>}

          {active === 'registration' && <section className="content-panel">
            <h3>GST Registration</h3><p className="panel-subtitle">Keep track of the information needed for GST registration.</p>
            <div className="info-panel"><strong>Registration checklist</strong><p>Prepare the following information before applying through the official GST Portal.</p></div>
            {['PAN details of the business or applicant','Valid email address and mobile number','Business address and proof','Bank account details','Identity and address documents','Business constitution details'].map((item,i) => <div className="check-row" key={i}><span>{String(i+1).padStart(2,'0')}</span>{item}</div>)}
            <a className="official-link" href="https://www.gst.gov.in/" target="_blank" rel="noreferrer">Visit official GST Portal ↗</a>
          </section>}

          {(active === 'gstr1' || active === 'gstr3b') && <section className="content-panel">
            <h3>{active === 'gstr1' ? 'GSTR-1 Return Preparation' : 'GSTR-3B Return Preparation'}</h3>
            <p className="panel-subtitle">{active === 'gstr1' ? 'Record your outward supply summary.' : 'Prepare a basic summary of your tax liability.'} This saves a local draft only.</p>
            <form className="dash-form" onSubmit={saveReturn}>
              <label>Return Period<input name="period" type="month" required /></label>
              <label>{active === 'gstr1' ? 'Total Outward Supplies (₹)' : 'Tax Amount (₹)'}<input name="amount" type="number" min="0" step="0.01" placeholder="Enter amount" required /></label>
              <div className="full-field info-panel">Please verify all figures and applicable GST rules before filing through the official GST Portal.</div>
              <button className="primary-button">Save Return as Draft</button>
            </form>
          </section>}

          {active === 'payments' && <section className="content-panel">
            <h3>Payments & Challan</h3><p className="panel-subtitle">Demo payment workspace for understanding the challan process.</p>
            <div className="payment-card"><span>PAYMENT WORKFLOW</span><h2>GST Tax Payment</h2><p>Review your tax liability and prepare challan information before using the official GST Portal.</p><button className="primary-button" onClick={createChallan}>Create Demo Challan</button></div>
            <a className="official-link" href="https://www.gst.gov.in/" target="_blank" rel="noreferrer">Open official GST Portal ↗</a>
          </section>}

          {active === 'history' && <section className="content-panel">
            <h3>My Returns</h3><p className="panel-subtitle">Your locally saved demonstration return drafts.</p>
            {returns.length === 0 ? <div className="empty-state"><strong>No return records yet</strong><p>Your saved GSTR-1 and GSTR-3B drafts will appear here.</p><button className="primary-button" onClick={() => setActive('gstr1')}>Prepare a Return</button></div> :
              <div className="table-wrap"><table><thead><tr><th>Return Type</th><th>Period</th><th>Amount (₹)</th><th>Status</th></tr></thead><tbody>{returns.map(item => <tr key={item.id}><td>{item.type}</td><td>{item.period}</td><td>{item.amount}</td><td><span className="draft-tag">{item.status}</span></td></tr>)}</tbody></table></div>}
          </section>}

          {active === 'support' && <section className="content-panel">
            <h3>Help & Support</h3><p className="panel-subtitle">Find useful information and support options.</p>
            <div className="faq-item"><strong>What is GST?</strong><p>Goods and Services Tax is an indirect tax applicable to the supply of goods and services in India.</p></div>
            <div className="faq-item"><strong>What is GSTR-1?</strong><p>GSTR-1 is a return containing details of outward supplies made during a tax period.</p></div>
            <div className="faq-item"><strong>What is GSTR-3B?</strong><p>GSTR-3B is a summary return used to declare tax liabilities and eligible input tax credit.</p></div>
            <div className="faq-item"><strong>Where can I file actual GST returns?</strong><p>Use the official GST Portal. This website is currently a demonstration project.</p><a className="official-link" href="https://www.gst.gov.in/" target="_blank" rel="noreferrer">GST Portal ↗</a></div>
          </section>}

          <footer className="dash-footer">© 2026 GST CONNECT · Business GST Management Workspace</footer>
        </div>
      </main>
    </div>
  );
}
