import React from 'react';
import {
  ShieldCheck,
  MessageSquareWarning,
  MailWarning,
  Link2Off,
  PhoneOff,
  CreditCard,
  AlertOctagon,
  CheckCircle2
} from 'lucide-react';
import { useAppContext } from '../../contexts/AppContext';

export default function SafetyTipsView() {
  const { t } = useAppContext();

  const TIP_CATEGORIES = [
    {
      id: 'sms',
      icon: MessageSquareWarning,
      title: t('tips.smsTitle'),
      badge: 'Smishing',
      tips: [t('tips.sms1'), t('tips.sms2'), t('tips.sms3')]
    },
    {
      id: 'email',
      icon: MailWarning,
      title: t('tips.emailTitle'),
      badge: 'Phishing',
      tips: [t('tips.email1'), t('tips.email2'), t('tips.email3')]
    },
    {
      id: 'url',
      icon: Link2Off,
      title: t('tips.urlTitle'),
      badge: 'Links & Domains',
      tips: [t('tips.url1'), t('tips.url2'), t('tips.url3')]
    },
    {
      id: 'phone',
      icon: PhoneOff,
      title: t('tips.phoneTitle'),
      badge: 'Vishing Calls',
      tips: [t('tips.phone1'), t('tips.phone2'), t('tips.phone3')]
    },
    {
      id: 'upi',
      icon: CreditCard,
      title: t('tips.upiTitle'),
      badge: 'Payments & OTP',
      tips: [t('tips.upi1'), t('tips.upi2'), t('tips.upi3')]
    }
  ];

  return (
    <div className="view-container tips-view-container">
      <div className="view-header">
        <div className="view-header-main">
          <div className="view-title-wrap">
            <div className="view-icon-badge">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h1 className="view-title">{t('tips.title')}</h1>
              <p className="view-subtitle">{t('tips.subtitle')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="tips-grid">
        {TIP_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          return (
            <section key={cat.id} className="card tip-card">
              <div className="tip-card-header">
                <div className="tip-card-icon">
                  <Icon size={20} />
                </div>
                <div>
                  <span className="tip-category-pill">{cat.badge}</span>
                  <h2 className="tip-card-title">{cat.title}</h2>
                </div>
              </div>
              <ul className="tip-list">
                {cat.tips.map((tip, idx) => (
                  <li key={idx} className="tip-list-item">
                    <CheckCircle2 size={16} className="tip-check-icon" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <section className="card emergency-tips-card">
        <div className="emergency-header">
          <AlertOctagon size={22} className="emergency-icon" />
          <div>
            <h2 className="emergency-title">{t('tips.emergencyTitle')}</h2>
            <p className="emergency-subtitle">{t('tips.emergencySubtitle')}</p>
          </div>
        </div>
        <div className="emergency-steps-grid">
          <div className="emergency-step">
            <span className="step-num">1</span>
            <p>{t('tips.emStep1')}</p>
          </div>
          <div className="emergency-step">
            <span className="step-num">2</span>
            <p>{t('tips.emStep2')}</p>
          </div>
          <div className="emergency-step">
            <span className="step-num">3</span>
            <p>{t('tips.emStep3')}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
