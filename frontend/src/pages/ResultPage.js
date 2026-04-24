import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend,
} from 'chart.js';
import { resultAPI } from '../services/api';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const getScoreColor = (score) => {
  if (score >= 80) return 'var(--accent-success)';
  if (score >= 60) return 'var(--accent-secondary)';
  if (score >= 40) return 'var(--accent-warning)';
  return 'var(--accent-danger)';
};

const getReadinessColor = (readiness) => {
  const map = {
    'Excellent': 'var(--accent-success)',
    'Ready': 'var(--accent-secondary)',
    'Almost Ready': 'var(--accent-warning)',
    'Needs Work': '#f7b96a',
    'Not Ready': 'var(--accent-danger)',
  };
  return map[readiness] || 'var(--text-secondary)';
};

const ScoreCircle = ({ score, size = 120, label }) => {
  const color = getScoreColor(score);
  const circumference = 2 * Math.PI * 45;
  const progress = (score / 100) * circumference;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
      <svg width={size} height={size} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
        <circle
          cx="50" cy="50" r="45" fill="none" stroke={color} strokeWidth="8"
          strokeDasharray={`${progress} ${circumference}`}
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
          style={{ transition: 'stroke-dasharray 1s ease' }}
        />
        <text x="50" y="50" textAnchor="middle" dominantBaseline="middle"
          fill={color} fontSize="20" fontFamily="'Syne', sans-serif" fontWeight="800">
          {score}
        </text>
        <text x="50" y="65" textAnchor="middle" fill="rgba(144,144,184,0.8)" fontSize="9" fontFamily="'DM Sans', sans-serif">
          / 100
        </text>
      </svg>
      {label && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontWeight: 600 }}>{label}</span>}
    </div>
  );
};

const ResultPage = () => {
  const { id } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedQ, setExpandedQ] = useState(null);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const { data } = await resultAPI.getOne(id);
        setResult(data.result);
      } catch (err) {
        console.error('Failed to fetch result:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [id]);

  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid rgba(124,106,247,0.2)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <p style={{ color: 'var(--text-muted)' }}>Loading your results...</p>
      </div>
    );
  }

  if (!result) return (
    <div style={{ textAlign: 'center', padding: '80px 24px' }}>
      <h2>Result not found</h2>
      <Link to="/dashboard" className="btn btn-primary" style={{ marginTop: '16px' }}>Back to Dashboard</Link>
    </div>
  );

  const { aiFeedback, sectionScores, questionResults, overallScore, overallGrade } = result;

  // Radar chart data
  const radarData = sectionScores?.length > 0 ? {
    labels: sectionScores.map((s) => s.domain),
    datasets: [{
      label: 'Your Score',
      data: sectionScores.map((s) => s.percentage),
      backgroundColor: 'rgba(124, 106, 247, 0.15)',
      borderColor: 'rgba(124, 106, 247, 0.8)',
      pointBackgroundColor: 'rgba(124, 106, 247, 1)',
      pointRadius: 4,
      borderWidth: 2,
    }],
  } : null;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'breakdown', label: 'Q&A Breakdown' },
    { id: 'feedback', label: 'AI Feedback' },
  ];

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px', animation: 'fadeIn 0.4s ease' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <Link to="/dashboard" style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textDecoration: 'none' }}>
            ← Dashboard
          </Link>
          <span style={{ color: 'var(--border-subtle)' }}>/</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Interview Result</span>
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700 }}>
          Interview Results
        </h1>
      </div>

      {/* Score Hero */}
      <div className="card" style={{
        marginBottom: '24px',
        background: 'var(--bg-card)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '24px',
        animation: 'slideUp 0.5s ease',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px', flexWrap: 'wrap' }}>
          <ScoreCircle score={overallScore} size={130} label="Overall Score" />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <span style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2rem',
                fontWeight: 800,
                color: getScoreColor(overallScore),
              }}>
                {overallGrade}
              </span>
              <span className="badge" style={{
                background: `${getReadinessColor(aiFeedback?.interviewReadiness)}22`,
                color: getReadinessColor(aiFeedback?.interviewReadiness),
                border: `1px solid ${getReadinessColor(aiFeedback?.interviewReadiness)}44`,
              }}>
                {aiFeedback?.interviewReadiness || 'Evaluated'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              {[
                { label: 'Questions', value: result.totalQuestions },
                { label: 'Attempted', value: result.attemptedQuestions },
                { label: 'Strong Answers', value: result.correctAnswers },
              ].map((stat) => (
                <div key={stat.label}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)' }}>{stat.value}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Link to="/interview/setup" className="btn btn-primary">Retake Interview</Link>
          <Link to="/history" className="btn btn-secondary">View History</Link>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', background: 'var(--bg-card)', padding: '4px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', width: 'fit-content' }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '8px 20px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: activeTab === tab.id ? 'var(--bg-card-hover)' : 'transparent',
              color: activeTab === tab.id ? 'var(--text-primary)' : 'var(--text-muted)',
              cursor: 'pointer',
              fontFamily: 'var(--font-display)',
              fontSize: '0.85rem',
              fontWeight: 600,
              transition: 'all var(--transition-fast)',
              borderBottom: activeTab === tab.id ? '2px solid var(--accent-primary)' : '2px solid transparent',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Overview */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: sectionScores?.length > 0 ? '1fr 1fr' : '1fr', gap: '20px', animation: 'fadeIn 0.3s ease' }}>
          {/* Section Scores */}
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Section Scores
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {sectionScores?.map((s) => (
                <div key={s.domain}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)', fontFamily: 'var(--font-display)', fontWeight: 600 }}>{s.domain}</span>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <span className="badge" style={{ background: 'transparent', border: 'none', color: getScoreColor(s.percentage), fontWeight: 700, fontSize: '0.85rem' }}>{s.grade}</span>
                      <span style={{ fontSize: '0.875rem', color: getScoreColor(s.percentage), fontWeight: 600 }}>{s.percentage}%</span>
                    </div>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${s.percentage}%`,
                      background: getScoreColor(s.percentage),
                      borderRadius: '3px',
                      transition: 'width 1s ease',
                    }} />
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '3px' }}>{s.questionsAttempted} questions</div>
                </div>
              ))}
            </div>
          </div>

          {/* Radar chart */}
          {radarData && (
            <div className="card">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                Skills Radar
              </h3>
              <div style={{ height: '250px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Radar data={radarData} options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  scales: {
                    r: {
                      min: 0, max: 100,
                      ticks: { color: 'rgba(144,144,184,0.6)', font: { size: 10 }, backdropColor: 'transparent' },
                      grid: { color: 'rgba(255,255,255,0.05)' },
                      pointLabels: { color: 'rgba(228,228,244,0.7)', font: { size: 11, family: "'Syne', sans-serif" } },
                    },
                  },
                  plugins: {
                    legend: { display: false },
                    tooltip: { backgroundColor: '#0f0f1e', borderColor: 'rgba(124,106,247,0.3)', borderWidth: 1, titleColor: '#e8e8f4', bodyColor: '#9090b8' },
                  },
                }} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab: Q&A Breakdown */}
      {activeTab === 'breakdown' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', animation: 'fadeIn 0.3s ease' }}>
          {questionResults?.map((qr, i) => (
            <div
              key={i}
              className="card"
              style={{ cursor: 'pointer', transition: 'all var(--transition-base)' }}
              onClick={() => setExpandedQ(expandedQ === i ? null : i)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-display)' }}>Q{i + 1}</span>
                    <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{qr.domain}</span>
                    {qr.skipped && <span className="badge badge-danger" style={{ fontSize: '0.7rem' }}>Skipped</span>}
                  </div>
                  <p style={{ color: 'var(--text-primary)', fontSize: '0.9rem', lineHeight: 1.5 }}>{qr.question}</p>
                </div>
                <div style={{ display: 'flex', flex: 'column', gap: '6px', textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 800, color: getScoreColor(qr.scores.total * 10) }}>
                    {qr.scores.total}/10
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{expandedQ === i ? '▲' : '▼'} details</div>
                </div>
              </div>

              {expandedQ === i && (
                <div style={{ marginTop: '16px', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '16px', animation: 'fadeIn 0.25s ease' }}>
                  {/* Sub-scores */}
                  <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                    {[
                      { label: 'Correctness', val: qr.scores.correctness },
                      { label: 'Clarity', val: qr.scores.clarity },
                      { label: 'Depth', val: qr.scores.depth },
                    ].map((sc) => (
                      <div key={sc.label} style={{ textAlign: 'center', minWidth: '70px' }}>
                        <div style={{ fontSize: '1.2rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: getScoreColor(sc.val * 10) }}>{sc.val}/10</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{sc.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* User answer */}
                  <div>
                    <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: '6px' }}>Your Answer</div>
                    <div style={{ background: 'var(--bg-input)', padding: '12px', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                      {qr.userAnswer}
                    </div>
                  </div>

                  {/* Ideal answer */}
                  {qr.idealAnswer && (
                    <div>
                      <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent-success)', marginBottom: '6px' }}>Ideal Answer</div>
                      <div style={{ background: 'rgba(106,247,185,0.06)', padding: '12px', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6, border: '1px solid rgba(106,247,185,0.15)' }}>
                        {qr.idealAnswer}
                      </div>
                    </div>
                  )}

                  {/* Feedback */}
                  {qr.feedback && (
                    <div>
                      <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent-primary)', marginBottom: '6px' }}>Feedback</div>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{qr.feedback}</p>
                    </div>
                  )}

                  {/* Keywords */}
                  <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                    {qr.keywordsHit?.length > 0 && (
                      <div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--accent-success)', marginBottom: '6px', fontFamily: 'var(--font-display)', textTransform: 'uppercase' }}>✓ Covered</div>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {qr.keywordsHit.map((k) => <span key={k} className="badge badge-success" style={{ fontSize: '0.7rem' }}>{k}</span>)}
                        </div>
                      </div>
                    )}
                    {qr.keywordsMissed?.length > 0 && (
                      <div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--accent-danger)', marginBottom: '6px', fontFamily: 'var(--font-display)', textTransform: 'uppercase' }}>✗ Missed</div>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {qr.keywordsMissed.map((k) => <span key={k} className="badge badge-danger" style={{ fontSize: '0.7rem' }}>{k}</span>)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tab: AI Feedback */}
      {activeTab === 'feedback' && aiFeedback && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', animation: 'fadeIn 0.3s ease' }}>
          {/* Summary */}
          <div className="card" style={{ borderColor: 'rgba(124,106,247,0.3)', background: 'rgba(124,106,247,0.05)' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, marginBottom: '12px' }}>📋 Summary</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{aiFeedback.summary}</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {/* Strengths */}
            <div className="card">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 700, marginBottom: '12px', color: 'var(--accent-success)' }}>💪 Strengths</h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {aiFeedback.strengths?.map((s, i) => (
                  <li key={i} style={{ display: 'flex', gap: '8px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    <span style={{ color: 'var(--accent-success)', flexShrink: 0 }}>✓</span> {s}
                  </li>
                ))}
              </ul>
            </div>

            {/* Weaknesses */}
            <div className="card">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 700, marginBottom: '12px', color: 'var(--accent-warning)' }}>⚠️ Areas to Improve</h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {aiFeedback.weaknesses?.map((w, i) => (
                  <li key={i} style={{ display: 'flex', gap: '8px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    <span style={{ color: 'var(--accent-warning)', flexShrink: 0 }}>→</span> {w}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Improvement Suggestions */}
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 700, marginBottom: '12px', color: 'var(--accent-primary)' }}>🚀 Improvement Suggestions</h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {aiFeedback.improvementSuggestions?.map((s, i) => (
                <li key={i} style={{ display: 'flex', gap: '10px', fontSize: '0.875rem', color: 'var(--text-secondary)', padding: '10px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)' }}>
                  <span style={{ color: 'var(--accent-primary)', fontWeight: 700, fontFamily: 'var(--font-mono)', flexShrink: 0 }}>{String(i + 1).padStart(2, '0')}</span> {s}
                </li>
              ))}
            </ul>
          </div>

          {/* Recommended Topics */}
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 700, marginBottom: '12px', color: 'var(--accent-secondary)' }}>📚 Recommended Study Topics</h3>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {aiFeedback.recommendedTopics?.map((t, i) => (
                <span key={i} className="badge badge-teal" style={{ fontSize: '0.8rem', padding: '6px 12px' }}>{t}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultPage;
