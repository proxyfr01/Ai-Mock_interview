import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { interviewAPI } from '../services/api';
import toast from 'react-hot-toast';

const TYPES = [
  { value: 'mixed', label: '🔀 Mixed', desc: 'All domains combined' },
  { value: 'DSA', label: '🧩 DSA', desc: 'Data Structures & Algorithms' },
  { value: 'Full Stack', label: '🌐 Full Stack', desc: 'Frontend, Backend & DevOps' },
  { value: 'Compiler Design', label: '⚙️ Compiler Design', desc: 'Lexing, Parsing & Code Gen' },
  { value: 'Core CS', label: '💻 Core CS', desc: 'OS, Networks, DBMS & OOP' },
];

const DIFFICULTIES = [
  { value: 'easy', label: '🟢 Easy', desc: 'Foundational concepts' },
  { value: 'medium', label: '🟡 Medium', desc: 'Industry standard level' },
  { value: 'hard', label: '🔴 Hard', desc: 'Senior/competitive level' },
];

const QUESTION_COUNTS = [5, 8, 10, 15, 20];
const TIMER_OPTIONS = [
  { value: 1800, label: '30 min' },
  { value: 3600, label: '1 hour' },
  { value: 5400, label: '1.5 hours' },
  { value: 7200, label: '2 hours' },
];

const InterviewSetupPage = () => {
  const navigate = useNavigate();
  const [config, setConfig] = useState({
    type: 'mixed',
    difficulty: 'medium',
    totalQuestions: 10,
    timerLimit: 3600,
    resumeContext: '',
  });
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    setLoading(true);
    try {
      const { data } = await interviewAPI.start(config);
      toast.success('Interview started! Good luck 🎯');
      navigate(`/interview/${data.interview._id}`, {
        state: {
          question: data.question,
          interview: data.interview,
        },
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start interview');
    } finally {
      setLoading(false);
    }
  };

  const SelectCard = ({ options, selected, onSelect, field }) => (
    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => setConfig({ ...config, [field]: opt.value })}
          style={{
            padding: '12px 18px',
            borderRadius: 'var(--radius-md)',
            border: `1px solid ${selected === opt.value ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
            background: selected === opt.value ? 'rgba(124,106,247,0.15)' : 'var(--bg-input)',
            color: selected === opt.value ? 'var(--text-primary)' : 'var(--text-secondary)',
            cursor: 'pointer',
            fontFamily: 'var(--font-display)',
            fontSize: '0.85rem',
            fontWeight: 600,
            transition: 'all var(--transition-base)',
            textAlign: 'left',
          }}
        >
          <div>{opt.label}</div>
          {opt.desc && <div style={{ fontSize: '0.72rem', opacity: 0.7, marginTop: '2px', fontFamily: 'var(--font-body)', fontWeight: 400 }}>{opt.desc}</div>}
        </button>
      ))}
    </div>
  );

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ marginBottom: '36px', animation: 'fadeIn 0.4s ease' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700, marginBottom: '8px' }}>
          Configure Interview
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Set up your mock interview session</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', animation: 'fadeIn 0.5s ease' }}>
        {/* Type */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            Interview Domain
          </h3>
          <SelectCard options={TYPES} selected={config.type} onSelect={() => {}} field="type" />
        </div>

        {/* Difficulty */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            Difficulty Level
          </h3>
          <SelectCard options={DIFFICULTIES} selected={config.difficulty} onSelect={() => {}} field="difficulty" />
        </div>

        {/* Question count & Timer */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            Session Settings
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label className="form-label">Number of Questions</label>
              <select
                className="form-select"
                value={config.totalQuestions}
                onChange={(e) => setConfig({ ...config, totalQuestions: parseInt(e.target.value) })}
              >
                {QUESTION_COUNTS.map((n) => (
                  <option key={n} value={n}>{n} Questions</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Time Limit</label>
              <select
                className="form-select"
                value={config.timerLimit}
                onChange={(e) => setConfig({ ...config, timerLimit: parseInt(e.target.value) })}
              >
                {TIMER_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Resume context (optional) */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', marginBottom: '4px' }}>
            Resume Context <span style={{ color: 'var(--text-muted)', fontWeight: 400, textTransform: 'none', fontSize: '0.75rem' }}>(optional)</span>
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '12px' }}>
            Paste your resume or key skills to get personalized questions
          </p>
          <textarea
            className="form-textarea"
            placeholder="e.g. 5 years React experience, worked on microservices at XYZ Corp, strong in system design..."
            value={config.resumeContext}
            onChange={(e) => setConfig({ ...config, resumeContext: e.target.value })}
            rows={4}
          />
        </div>

        {/* Summary & Start */}
        <div style={{
          padding: '20px 24px',
          background: 'rgba(124,106,247,0.08)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid rgba(124,106,247,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
              {config.totalQuestions} questions
            </strong>
            {' · '}
            <strong style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
              {config.type}
            </strong>
            {' · '}
            <strong style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
              {config.difficulty}
            </strong>
            {' · '}
            {TIMER_OPTIONS.find(t => t.value === config.timerLimit)?.label} limit
          </div>
          <button
            className="btn btn-primary btn-lg"
            onClick={handleStart}
            disabled={loading}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                Starting...
              </span>
            ) : 'Start Interview →'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InterviewSetupPage;
