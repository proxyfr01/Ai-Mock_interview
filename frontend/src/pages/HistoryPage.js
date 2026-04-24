import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { interviewAPI } from '../services/api';
import toast from 'react-hot-toast';

const getScoreColor = (score) => {
  if (!score && score !== 0) return 'var(--text-muted)';
  if (score >= 80) return 'var(--accent-success)';
  if (score >= 60) return 'var(--accent-secondary)';
  if (score >= 40) return 'var(--accent-warning)';
  return 'var(--accent-danger)';
};

const statusBadge = (status) => {
  const map = {
    completed: { label: 'Completed', className: 'badge-success' },
    active: { label: 'In Progress', className: 'badge-primary' },
    paused: { label: 'Paused', className: 'badge-warning' },
    abandoned: { label: 'Abandoned', className: 'badge-danger' },
  };
  return map[status] || { label: status, className: 'badge-primary' };
};

const HistoryPage = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchInterviews = async (p = 1) => {
    setLoading(true);
    try {
      const { data } = await interviewAPI.getAll({ page: p, limit: 10 });
      setInterviews(data.interviews);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load interview history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInterviews(page); }, [page]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this interview permanently?')) return;
    setDeleting(id);
    try {
      await interviewAPI.delete(id);
      toast.success('Interview deleted');
      fetchInterviews(page);
    } catch {
      toast.error('Failed to delete');
    } finally {
      setDeleting(null);
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700, marginBottom: '4px' }}>Interview History</h1>
          <p style={{ color: 'var(--text-muted)' }}>All your past mock interview sessions</p>
        </div>
        <Link to="/interview/setup" className="btn btn-primary">+ New Interview</Link>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: '90px', borderRadius: 'var(--radius-lg)' }} />
          ))}
        </div>
      ) : interviews.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 24px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📭</div>
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '8px' }}>No interviews yet</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Start your first mock interview to see your history here</p>
          <Link to="/interview/setup" className="btn btn-primary">Start First Interview</Link>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {interviews.map((iv, i) => {
              const badge = statusBadge(iv.status);
              const score = iv.result?.overallScore;
              return (
                <div
                  key={iv._id}
                  className="card"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap', animation: 'fadeIn 0.3s ease', animationDelay: `${i * 0.04}s`, animationFillMode: 'both', opacity: 0 }}
                >
                  <div style={{ flex: 1, minWidth: '200px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
                      <span className={`badge ${badge.className}`} style={{ fontSize: '0.7rem' }}>{badge.label}</span>
                      <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{iv.type}</span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{formatDate(iv.createdAt)}</span>
                    </div>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                      {iv.title || `${iv.type} Interview`}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '3px' }}>
                      {iv.totalQuestions} questions · {iv.difficulty}
                    </div>
                  </div>

                  {/* Score */}
                  {score !== undefined && score !== null && (
                    <div style={{ textAlign: 'center', minWidth: '60px' }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 800, color: getScoreColor(score) }}>{score}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Score</div>
                    </div>
                  )}

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                    {iv.status === 'completed' && iv.result && (
                      <Link to={`/result/${iv.result._id || iv.result}`} className="btn btn-secondary btn-sm">
                        View Results
                      </Link>
                    )}
                    {(iv.status === 'active' || iv.status === 'paused') && (
                      <Link to={`/interview/${iv._id}`} className="btn btn-primary btn-sm">
                        {iv.status === 'paused' ? 'Resume' : 'Continue'}
                      </Link>
                    )}
                    <button
                      onClick={() => handleDelete(iv._id)}
                      disabled={deleting === iv._id}
                      className="btn btn-danger btn-sm"
                    >
                      {deleting === iv._id ? '...' : 'Delete'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>← Prev</button>
              <span style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)', fontSize: '0.875rem', padding: '0 12px' }}>
                Page {page} of {pagination.pages}
              </span>
              <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default HistoryPage;
