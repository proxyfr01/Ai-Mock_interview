import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const FEATURES = [
  {
    icon: '🧠',
    title: 'AI-Powered Questions',
    desc: 'Dynamic questions across DSA, Full Stack, Compiler Design, and Core CS — tailored to your level.',
  },
  {
    icon: '📊',
    title: 'Real-Time Evaluation',
    desc: 'Get instant scores on correctness, clarity, and depth with detailed per-question feedback.',
  },
  {
    icon: '📈',
    title: 'Performance Analytics',
    desc: 'Track your progress with visual dashboards, section-wise breakdowns, and trend charts.',
  },
  {
    icon: '⏱️',
    title: 'Timed Sessions',
    desc: 'Practice under real interview pressure with countdown timers. Pause and resume anytime.',
  },
  {
    icon: '💡',
    title: 'Actionable Feedback',
    desc: 'Get personalized study recommendations, identified weaknesses, and improvement paths.',
  },
  {
    icon: '🎯',
    title: 'Multiple Domains',
    desc: 'Choose from DSA, Full Stack Dev, Compiler Design, or Core CS — or mix them all.',
  },
];

const STATS = [
  { value: '4', label: 'Technical Domains' },
  { value: '3', label: 'Difficulty Levels' },
  { value: '∞', label: 'Unique Questions' },
  { value: 'AI', label: 'Powered Evaluation' },
];

const LandingPage = () => {
  const heroRef = useRef(null);

  useEffect(() => {
    // Staggered entrance animation
    const elements = heroRef.current?.querySelectorAll('[data-animate]');
    elements?.forEach((el, i) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      setTimeout(() => {
        el.style.transition = 'all 0.6s ease';
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      }, i * 120);
    });
  }, []);

  return (
    <div style={{ minHeight: '100vh', overflow: 'hidden' }}>
      {/* ── Navbar ── */}
      <nav style={{
        padding: '20px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.4rem',
          fontWeight: 800,
          background: 'var(--gradient-primary)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          InterviewAI
        </span>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/login" className="btn btn-ghost">Sign In</Link>
          <Link to="/register" className="btn btn-primary">Get Started →</Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section ref={heroRef} style={{
        padding: '80px 40px 120px',
        textAlign: 'center',
        maxWidth: '900px',
        margin: '0 auto',
      }}>
        {/* Badge */}
        <div data-animate style={{ marginBottom: '24px' }}>
          <span className="badge badge-primary" style={{ fontSize: '0.8rem', padding: '6px 16px' }}>
            ✦ Powered by Claude AI
          </span>
        </div>

        {/* Headline */}
        <h1 data-animate style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
          fontWeight: 800,
          lineHeight: 1.1,
          marginBottom: '24px',
          letterSpacing: '-0.02em',
        }}>
          Ace your next{' '}
          <span style={{
            background: 'var(--gradient-primary)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            tech interview
          </span>
          <br />with AI coaching
        </h1>

        {/* Subtitle */}
        <p data-animate style={{
          fontSize: '1.1rem',
          color: 'var(--text-secondary)',
          maxWidth: '600px',
          margin: '0 auto 40px',
          lineHeight: 1.7,
        }}>
          Practice with AI-generated questions, get instant evaluation on every answer,
          and receive personalized feedback to accelerate your interview preparation.
        </p>

        {/* CTAs */}
        <div data-animate style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register" className="btn btn-primary btn-lg" style={{ minWidth: '180px' }}>
            Start Free Interview
          </Link>
          <Link to="/login" className="btn btn-secondary btn-lg">
            Sign In
          </Link>
        </div>

        {/* Stats */}
        <div data-animate style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px',
          marginTop: '80px',
          padding: '32px',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-subtle)',
        }}>
          {STATS.map((stat, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2rem',
                fontWeight: 800,
                background: 'var(--gradient-primary)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                marginBottom: '4px',
              }}>
                {stat.value}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'var(--font-display)' }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ padding: '80px 40px', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '16px' }}>
            Everything you need to prepare
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '500px', margin: '0 auto' }}>
            A complete interview prep system powered by state-of-the-art AI
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '20px',
        }}>
          {FEATURES.map((f, i) => (
            <div key={i} className="card" style={{
              animation: 'fadeIn 0.5s ease forwards',
              animationDelay: `${i * 0.08}s`,
              opacity: 0,
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '12px' }}>{f.icon}</div>
              <h3 style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1rem',
                fontWeight: 700,
                marginBottom: '8px',
                color: 'var(--text-primary)',
              }}>
                {f.title}
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section style={{ padding: '80px 40px', textAlign: 'center' }}>
        <div style={{
          maxWidth: '600px',
          margin: '0 auto',
          padding: '60px 40px',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border-primary)',
          boxShadow: 'var(--shadow-glow)',
        }}>
          <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '16px' }}>
            Ready to start practicing?
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
            Create your free account and begin your first AI mock interview today.
          </p>
          <Link to="/register" className="btn btn-primary btn-lg">
            Create Free Account →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        padding: '24px',
        borderTop: '1px solid var(--border-subtle)',
        color: 'var(--text-muted)',
        fontSize: '0.8rem',
        fontFamily: 'var(--font-display)',
      }}>
        InterviewAI — AI Mock Interview Platform
      </footer>
    </div>
  );
};

export default LandingPage;
