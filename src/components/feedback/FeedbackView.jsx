import React, { useState } from 'react';
import {
  HelpCircle,
  MessageSquare,
  Send,
  CheckCircle2,
  AlertCircle,
  Trash2,
  BookOpen,
  ArrowRight
} from 'lucide-react';
import { useAppContext } from '../../contexts/AppContext';

const FEEDBACK_STORAGE_KEY = 'smartshield_user_feedback_v1';

function loadFeedbackList() {
  try {
    const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

export default function FeedbackView({ onNavigateAbout }) {
  const { t } = useAppContext();

  const [category, setCategory] = useState('general');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [feedbackList, setFeedbackList] = useState(loadFeedbackList);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSubmittedSuccess(false);

    if (!subject.trim() || subject.trim().length < 3) {
      setError(t('feedback.errSubject'));
      return;
    }
    if (!message.trim() || message.trim().length < 10) {
      setError(t('feedback.errMessage'));
      return;
    }

    const entry = {
      id: `fb-${Date.now()}`,
      category,
      subject: subject.trim(),
      message: message.trim(),
      email: email.trim(),
      timestamp: new Date().toISOString()
    };

    const next = [entry, ...feedbackList];
    setFeedbackList(next);
    try {
      localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(next));
    } catch {}

    setSubject('');
    setMessage('');
    setEmail('');
    setSubmittedSuccess(true);
    setTimeout(() => setSubmittedSuccess(false), 4000);
  };

  const handleDeleteFeedback = (id) => {
    const next = feedbackList.filter((item) => item.id !== id);
    setFeedbackList(next);
    try {
      localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  return (
    <div className="view-container feedback-view-container">
      <div className="view-header">
        <div className="view-header-main">
          <div className="view-title-wrap">
            <div className="view-icon-badge">
              <MessageSquare size={22} />
            </div>
            <div>
              <h1 className="view-title">{t('feedback.title')}</h1>
              <p className="view-subtitle">{t('feedback.subtitle')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="feedback-grid">
        {/* Submit Feedback Form */}
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">{t('feedback.formTitle')}</h2>
              <p className="card-subtitle">{t('feedback.formSubtitle')}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="fb-category" className="form-label">{t('feedback.categoryLabel')}</label>
              <select
                id="fb-category"
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="general">{t('feedback.catGeneral')}</option>
                <option value="false-positive">{t('feedback.catFalsePositive')}</option>
                <option value="bug">{t('feedback.catBug')}</option>
                <option value="feature">{t('feedback.catFeature')}</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="fb-subject" className="form-label">{t('feedback.subjectLabel')}</label>
              <input
                id="fb-subject"
                type="text"
                className="form-control"
                placeholder={t('feedback.subjectPlaceholder')}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="fb-message" className="form-label">{t('feedback.messageLabel')}</label>
              <textarea
                id="fb-message"
                className="form-control"
                rows={5}
                placeholder={t('feedback.messagePlaceholder')}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="fb-email" className="form-label">
                {t('feedback.emailLabel')}
                <span className="form-hint">{t('detection.optional')}</span>
              </label>
              <input
                id="fb-email"
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {error && (
              <div className="alert-error" role="alert" style={{ marginBottom: 14 }}>
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {submittedSuccess && (
              <div className="privacy-success-banner" role="status" style={{ marginBottom: 14 }}>
                <CheckCircle2 size={16} />
                <span>{t('feedback.successMsg')}</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary">
              <Send size={15} />
              <span>{t('feedback.submitBtn')}</span>
            </button>
          </form>
        </section>

        {/* Quick Help & Submitted Feedback Log */}
        <div className="feedback-side-col">
          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">
                  <HelpCircle size={18} color="#38bdf8" />
                  {t('feedback.quickHelpTitle')}
                </h2>
                <p className="card-subtitle">{t('feedback.quickHelpSubtitle')}</p>
              </div>
            </div>
            <ul className="explanation-bullets" style={{ marginBottom: 16 }}>
              <li>{t('feedback.helpStep1')}</li>
              <li>{t('feedback.helpStep2')}</li>
              <li>{t('feedback.helpStep3')}</li>
            </ul>
            {onNavigateAbout && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={onNavigateAbout}>
                <BookOpen size={14} />
                <span>{t('nav.about')}</span>
                <ArrowRight size={14} />
              </button>
            )}
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">{t('feedback.recentTitle')}</h2>
                <p className="card-subtitle">{t('feedback.recentSubtitle')}</p>
              </div>
            </div>

            {feedbackList.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                {t('feedback.emptyRecent')}
              </p>
            ) : (
              <div className="feedback-history-list">
                {feedbackList.map((item) => (
                  <div key={item.id} className="feedback-history-item">
                    <div className="feedback-history-top">
                      <span className="badge-channel">{item.category}</span>
                      <button
                        type="button"
                        className="btn-delete-row"
                        onClick={() => handleDeleteFeedback(item.id)}
                        title={t('privacy.deleteBtn')}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <h4 className="feedback-history-subject">{item.subject}</h4>
                    <p className="feedback-history-msg">{item.message}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
