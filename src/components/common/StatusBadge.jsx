import React from 'react';
import { ShieldCheck, AlertTriangle, ShieldAlert } from 'lucide-react';
import { CLASSIFICATIONS } from '../../data/demoData';
import { useAppContext } from '../../contexts/AppContext';

export default function StatusBadge({ classification }) {
  const { t } = useAppContext();

  if (classification === CLASSIFICATIONS.SAFE) {
    return (
      <span
        className="status-badge safe"
        role="status"
        aria-label={`${t('history.classification')}: ${t('classifications.safe')}`}
      >
        <ShieldCheck size={14} aria-hidden="true" />
        <span>{t('classifications.safe')}</span>
      </span>
    );
  }

  if (classification === CLASSIFICATIONS.FRAUDULENT) {
    return (
      <span
        className="status-badge fraud"
        role="status"
        aria-label={`${t('history.classification')}: ${t('classifications.fraudulent')}`}
      >
        <ShieldAlert size={14} aria-hidden="true" />
        <span>{t('classifications.fraudulent')}</span>
      </span>
    );
  }

  return (
    <span
      className="status-badge suspicious"
      role="status"
      aria-label={`${t('history.classification')}: ${t('classifications.suspicious')}`}
    >
      <AlertTriangle size={14} aria-hidden="true" />
      <span>{t('classifications.suspicious')}</span>
    </span>
  );
}
