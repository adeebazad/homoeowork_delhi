import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';

// A simple modern Header
const Header = () => (
  <nav className="navbar">
    <Link to="/" className="nav-brand">MyHealth Homoeo</Link>
    <div className="nav-links">
      <Link to="/appointments">Appointments</Link>
      <Link to="/blog">Blog</Link>
      <Link to="/login" className="btn-primary" style={{ padding: '8px 20px' }}>Sign In</Link>
    </div>
  </nav>
);

// A stunning Hero section
const Home = () => (
  <main className="hero">
    <div className="hero-content animate-fade-in">
      <h1>Natural Healing for a Better Tomorrow</h1>
      <p>
        Experience premium homoeopathic care with our personalized treatments. 
        We combine traditional wisdom with modern convenience.
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        <button className="btn-primary">Book Consultation</button>
        <button className="glass-panel" style={{ padding: '12px 24px', border: '1px solid var(--glass-border)', color: 'white', background: 'transparent', cursor: 'pointer', borderRadius: '9999px' }}>
          Learn More
        </button>
      </div>
    </div>
  </main>
);

function App() {
  return (
    <Router>
      <div className="App">
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
