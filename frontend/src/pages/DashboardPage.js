import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { useAuth } from '../context/AuthContext';
import { resultAPI } from '../services/api';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
);

const CHART_DEFAULTS = {
  color: 'rgba(228, 228, 244, 0.7)',
  grid: 'rgba(255,255,255,0.04)',
};

const getScoreColor = (score) => {
  if (score >= 80) return 'var(--accent-success)';
  if (score >= 60) return 'var(--accent-secondary)';
  if (score >= 40) return 'var(--accent-warning)';
  return 'var(--accent-danger)';
};

const StatCard = ({ label, value, sub, color, delay = 0 }) => (
  <div className="card animate-fade-in" style={{ animationDelay: `${delay}s` }}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        {label}
      </span>
      <span style={{
        fontSize: '2.2rem',
        fontWeight: 800,
        fontFamily: 'var(--font-display)',
        color: color || 'var(--text-primary)',
        lineHeight: 1,
      }}>
        {value}
      </span>
      {sub && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{sub}</span>}
    </div>
  </div>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await resultAPI.getDashboardAnalytics();
        setAnalytics(data.analytics);
      } catch (err) {
        console.error('Failed to fetch analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f0f1e',
        borderColor: 'rgba(124,106,247,0.3)',
        borderWidth: 1,
        titleColor: '#e8e8f4',
        bodyColor: '#9090b8',
        padding: 12,
      },
    },
    scales: {
      x: { ticks: { color: CHART_DEFAULTS.color, font: { size: 11 } }, grid: { color: CHART_DEFAULTS.grid, borderColor: CHART_DEFAULTS.grid } },
      y: { ticks: { color: CHART_DEFAULTS.color, font: { size: 11 } }, grid: { color: CHART_DEFAULTS.grid, borderColor: CHART_DEFAULTS.grid }, min: 0, max: 100 },
    },
  };

  // Line chart data (score trend)
  const lineData = analytics?.recentTrend?.length > 0 ? {
    labels: analytics.recentTrend.map((t) => `#${t.index}`),
    datasets: [{
      data: analytics.recentTrend.map((t) => t.score),
      borderColor: '#7c6af7',
      backgroundColor: 'rgba(124, 106, 247, 0.08)',
      pointBackgroundColor: analytics.recentTrend.map((t) => getScoreColor(t.score)),
      pointBorderColor: 'transparent',
      pointRadius: 6,
      tension: 0.4,
      fill: true,
    }],
  } : null;

  // Bar chart data (domain performance)
  const domainLabels = Object.keys(analytics?.domainPerformance || {});
  const barData = domainLabels.length > 0 ? {
    labels: domainLabels,
    datasets: [{
      data: domainLabels.map((d) => analytics.domainPerformance[d]),
      backgroundColor: ['rgba(124,106,247,0.7)', 'rgba(77,232,194,0.7)', 'rgba(247,185,106,0.7)', 'rgba(247,106,124,0.7)'],
      borderColor: ['rgba(124,106,247,1)', 'rgba(77,232,194,1)', 'rgba(247,185,106,1)', 'rgba(247,106,124,1)'],
      borderWidth: 1,
      borderRadius: 6,
    }],
  } : null;

  // Doughnut chart (grade distribution)
  const grades = analytics?.gradeDistribution || {};
  const doughnutData = Object.keys(grades).length > 0 ? {
    labels: Object.keys(grades),
    datasets: [{
      data: Object.values(grades),
      backgroundColor: ['rgba(124,106,247,0.8)', 'rgba(77,232,194,0.8)', 'rgba(247,185,106,0.8)', 'rgba(247,106,124,0.8)', 'rgba(168,158,248,0.8)'],
      borderColor: 'transparent',
      hoverOffset: 4,
    }],
  } : null;

  if (loading) {
    return (
      <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: '100px', borderRadius: 'var(--radius-lg)' }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '32px 24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px', animation: 'fadeIn 0.4s ease' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 700, marginBottom: '6px' }}>
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          {analytics?.totalInterviews > 0
            ? `You've completed ${analytics.totalInterviews} interview${analytics.totalInterviews !== 1 ? 's' : ''}. Keep pushing!`
            : "Ready to start your first mock interview?"}
        </p>
      </div>

      {/* CTA Banner (if no interviews) */}
      {analytics?.totalInterviews === 0 && (
        <div style={{
          padding: '32px',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-lg)',
          border: '1px dashed var(--border-primary)',
          textAlign: 'center',
          marginBottom: '32px',
          animation: 'fadeIn 0.5s ease',
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🚀</div>
          <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '8px' }}>Start your first interview</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
            Practice with AI-generated questions and get instant feedback on your answers.
          </p>
          <Link to="/interview/setup" className="btn btn-primary btn-lg">
            Begin Mock Interview →
          </Link>
        </div>
      )}

      {/* Stats Grid */}
      {analytics?.totalInterviews > 0 && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <StatCard label="Total Interviews" value={analytics.totalInterviews} delay={0} />
            <StatCard
              label="Average Score"
              value={`${analytics.averageScore}%`}
              color={getScoreColor(analytics.averageScore)}
              sub={analytics.scoreImprovement !== 0 ? `${analytics.scoreImprovement > 0 ? '↑' : '↓'} ${Math.abs(analytics.scoreImprovement)}% vs prev 5` : 'No prior data'}
              delay={0.05}
            />
            <StatCard label="Best Score" value={`${analytics.bestScore}%`} color="var(--accent-success)" delay={0.1} />
            <StatCard label="Day Streak" value={`${analytics.streakDays}🔥`} sub="consecutive days" delay={0.15} />
          </div>

          {/* Quick Action */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '32px', flexWrap: 'wrap' }}>
            <Link to="/interview/setup" className="btn btn-primary">+ New Interview</Link>
            <Link to="/history" className="btn btn-secondary">View History</Link>
            {analytics?.latestResult && (
              <Link to={`/result/${analytics.latestResult._id}`} className="btn btn-ghost">
                Last Result →
              </Link>
            )}
          </div>

          {/* Charts Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '20px' }}>
            {/* Line chart */}
            <div className="card animate-fade-in stagger-2">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 700, marginBottom: '20px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Score Trend
              </h3>
              {lineData ? (
                <div style={{ height: '220px' }}>
                  <Line data={lineData} options={chartOptions} />
                </div>
              ) : (
                <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                  Not enough data yet
                </div>
              )}
            </div>

            {/* Doughnut chart */}
            <div className="card animate-fade-in stagger-3">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 700, marginBottom: '20px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Grade Distribution
              </h3>
              {doughnutData ? (
                <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Doughnut data={doughnutData} options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: { color: 'var(--text-secondary)', font: { size: 11 }, padding: 12, boxWidth: 10 },
                      },
                      tooltip: {
                        backgroundColor: '#0f0f1e',
                        borderColor: 'rgba(124,106,247,0.3)',
                        borderWidth: 1,
                        titleColor: '#e8e8f4',
                        bodyColor: '#9090b8',
                      },
                    },
                    cutout: '65%',
                  }} />
                </div>
              ) : (
                <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                  No grade data
                </div>
              )}
            </div>
          </div>

          {/* Domain Bar Chart */}
          {barData && (
            <div className="card animate-fade-in stagger-4">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 700, marginBottom: '20px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Domain Performance (Average %)
              </h3>
              <div style={{ height: '220px' }}>
                <Bar data={barData} options={{
                  ...chartOptions,
                  scales: {
                    ...chartOptions.scales,
                    y: { ...chartOptions.scales.y, max: 100 },
                  },
                  plugins: {
                    ...chartOptions.plugins,
                    legend: { display: false },
                  },
                }} />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DashboardPage;
