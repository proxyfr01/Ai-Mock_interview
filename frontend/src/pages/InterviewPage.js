import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { interviewAPI } from '../services/api';
import toast from 'react-hot-toast';

const DOMAIN_COLORS = {
  'DSA': '#7c6af7',
  'Full Stack': '#4de8c2',
  'Compiler Design': '#f7b96a',
  'Core CS': '#f76a7c',
  'General': '#9090b8',
};

const formatTime = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const TypingIndicator = () => (
  <div style={{ display: 'flex', gap: '4px', alignItems: 'center', padding: '12px 16px' }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{
        width: '6px', height: '6px',
        borderRadius: '50%',
        background: 'var(--accent-primary)',
        animation: `typing 1.2s ease-in-out infinite`,
        animationDelay: `${i * 0.2}s`,
      }} />
    ))}
  </div>
);

const InterviewPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(location.state?.interview || null);
  const [messages, setMessages] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(location.state?.question || null);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(10);

  const messagesEndRef = useRef(null);
  const timerRef = useRef(null);
  const answerRef = useRef(null);

  // Initialize from state or fetch interview
  useEffect(() => {
    if (location.state?.question && location.state?.interview) {
      const { question, interview: iv } = location.state;
      setInterview(iv);
      setTimeRemaining(iv.timerLimit);
      setTotalQuestions(iv.totalQuestions);
      setMessages([{ role: 'assistant', content: question.content, domain: question.domain, questionNumber: 1 }]);
      setCurrentQuestion(question);
      setQuestionNumber(1);
    } else {
      // Resume existing interview
      fetchInterview();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchInterview = async () => {
    setLoading(true);
    try {
      const { data } = await interviewAPI.resume(id);
      setInterview(data.interview);
      setTimeRemaining(data.interview.timeRemaining || data.interview.timerLimit);
      setTotalQuestions(data.interview.totalQuestions);

      // Rebuild messages from history
      const msgs = data.messages.map((m) => ({
        role: m.role,
        content: m.content,
        domain: m.domain,
        questionNumber: m.questionIndex + 1,
      }));
      setMessages(msgs);

      if (data.lastQuestion) {
        setCurrentQuestion(data.lastQuestion);
        setQuestionNumber(data.lastQuestion.questionNumber);
      }
    } catch (err) {
      toast.error('Failed to load interview');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  // Countdown timer
  useEffect(() => {
    if (timeRemaining === null || isComplete) return;
    if (timeRemaining <= 0) {
      handleTimeUp();
      return;
    }
    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeRemaining === null, isComplete]);

  const handleTimeUp = useCallback(async () => {
    clearInterval(timerRef.current);
    toast('⏰ Time is up! Submitting interview...', { icon: '⏰' });
    await finishInterview();
  }, []);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const addMessage = (role, content, extras = {}) => {
    setMessages((prev) => [...prev, { role, content, ...extras }]);
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim() && !window.confirm('Submit with empty answer?')) return;

    setSubmitting(true);
    const userAnswer = answer.trim();

    // Add user answer to chat
    addMessage('user', userAnswer || '(Skipped)');
    setAnswer('');

    try {
      const { data } = await interviewAPI.submitAnswer(id, {
        answer: userAnswer,
        timeRemaining,
      });

      if (data.isComplete) {
        addMessage('assistant', '✅ All questions answered! Processing your results now...');
        setIsComplete(true);
        await finishInterview();
      } else {
        // Add next question
        const q = data.question;
        addMessage('assistant', q.content, { domain: q.domain, questionNumber: q.questionNumber });
        setCurrentQuestion(q);
        setQuestionNumber(q.questionNumber);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit answer');
      setMessages((prev) => prev.slice(0, -1)); // Remove optimistic user message
      setAnswer(userAnswer); // Restore answer
    } finally {
      setSubmitting(false);
    }
  };

  const finishInterview = async () => {
    clearInterval(timerRef.current);
    setEvaluating(true);
    try {
      const { data } = await interviewAPI.complete(id);
      toast.success('Interview evaluated! Redirecting to results...');
      setTimeout(() => navigate(`/result/${data.result._id}`), 1500);
    } catch (err) {
      toast.error('Evaluation failed. Please try again.');
    } finally {
      setEvaluating(false);
    }
  };

  const handlePause = async () => {
    clearInterval(timerRef.current);
    try {
      await interviewAPI.pause(id, { timeRemaining });
      toast.success('Interview paused. Come back anytime!');
      navigate('/history');
    } catch {
      toast.error('Failed to pause interview');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSubmitAnswer();
    }
  };

  const timerColor = timeRemaining < 300 ? 'var(--accent-danger)' : timeRemaining < 600 ? 'var(--accent-warning)' : 'var(--accent-secondary)';

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid rgba(124,106,247,0.2)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <p style={{ color: 'var(--text-muted)' }}>Loading interview...</p>
      </div>
    );
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>
      {/* ── Header Bar ── */}
      <div style={{
        padding: '12px 24px',
        background: 'rgba(5,5,8,0.9)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            InterviewAI
          </span>
          <span style={{ width: '1px', height: '20px', background: 'var(--border-subtle)' }} />
          <span className="badge badge-primary">
            Q {questionNumber}/{totalQuestions}
          </span>
          {currentQuestion?.domain && (
            <span className="badge" style={{
              background: `${DOMAIN_COLORS[currentQuestion.domain]}22`,
              color: DOMAIN_COLORS[currentQuestion.domain],
              border: `1px solid ${DOMAIN_COLORS[currentQuestion.domain]}44`,
            }}>
              {currentQuestion.domain}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Timer */}
          {timeRemaining !== null && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontFamily: 'var(--font-mono)',
              fontSize: '1rem',
              fontWeight: 500,
              color: timerColor,
              padding: '6px 12px',
              background: `${timerColor}11`,
              borderRadius: 'var(--radius-md)',
              border: `1px solid ${timerColor}33`,
            }}>
              ⏱ {formatTime(timeRemaining)}
            </div>
          )}

          {/* Progress bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '120px', height: '4px', background: 'var(--bg-card)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${((questionNumber - 1) / totalQuestions) * 100}%`,
                background: 'var(--gradient-primary)',
                transition: 'width 0.5s ease',
                borderRadius: '2px',
              }} />
            </div>
          </div>

          <button onClick={handlePause} className="btn btn-secondary btn-sm">Pause</button>
        </div>
      </div>

      {/* ── Chat Area ── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '860px', width: '100%', margin: '0 auto' }}>
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              animation: 'fadeIn 0.3s ease',
              animationFillMode: 'both',
            }}
          >
            {msg.role === 'assistant' && (
              <div style={{
                width: '32px', height: '32px',
                borderRadius: '50%',
                background: 'var(--gradient-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.8rem', fontWeight: 700, color: 'white',
                flexShrink: 0,
                marginRight: '10px',
                marginTop: '4px',
                fontFamily: 'var(--font-display)',
              }}>
                AI
              </div>
            )}
            <div style={{
              maxWidth: '75%',
              padding: '14px 18px',
              borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '4px 18px 18px 18px',
              background: msg.role === 'user' ? 'rgba(124,106,247,0.2)' : 'var(--bg-card)',
              border: `1px solid ${msg.role === 'user' ? 'rgba(124,106,247,0.3)' : 'var(--border-subtle)'}`,
              color: 'var(--text-primary)',
              fontSize: '0.95rem',
              lineHeight: 1.65,
              whiteSpace: 'pre-wrap',
            }}>
              {msg.domain && msg.role === 'assistant' && (
                <div style={{
                  fontSize: '0.7rem',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  color: DOMAIN_COLORS[msg.domain] || 'var(--text-muted)',
                  marginBottom: '8px',
                }}>
                  {msg.domain} · Question {msg.questionNumber}
                </div>
              )}
              {msg.content}
            </div>
          </div>
        ))}

        {submitting && (
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', color: 'white', fontFamily: 'var(--font-display)', fontWeight: 700 }}>AI</div>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: '4px 18px 18px 18px', overflow: 'hidden' }}>
              <TypingIndicator />
            </div>
          </div>
        )}

        {evaluating && (
          <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)', animation: 'pulse 2s ease-in-out infinite' }}>
            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🤖</div>
            <p>AI is evaluating your responses...</p>
            <p style={{ fontSize: '0.8rem', marginTop: '4px' }}>This may take 30-60 seconds</p>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ── Answer Input ── */}
      {!isComplete && !evaluating && (
        <div style={{
          flexShrink: 0,
          padding: '16px 24px',
          background: 'rgba(5,5,8,0.9)',
          backdropFilter: 'blur(20px)',
          borderTop: '1px solid var(--border-subtle)',
        }}>
          <div style={{ maxWidth: '860px', margin: '0 auto', display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <textarea
                ref={answerRef}
                className="form-textarea"
                placeholder="Type your answer here... (Ctrl+Enter to submit)"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={3}
                disabled={submitting}
                style={{ resize: 'none', marginBottom: 0 }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>Ctrl+Enter to submit</span>
                <span>{answer.length}/5000</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                className="btn btn-primary"
                onClick={handleSubmitAnswer}
                disabled={submitting || evaluating}
                style={{ whiteSpace: 'nowrap' }}
              >
                {submitting ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                    Submitting
                  </span>
                ) : 'Submit →'}
              </button>
              <button
                className="btn btn-ghost btn-sm"
                onClick={handleSubmitAnswer}
                disabled={submitting}
                style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}
              >
                Skip question
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InterviewPage;
