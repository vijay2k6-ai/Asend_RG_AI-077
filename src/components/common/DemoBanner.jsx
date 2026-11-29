import React from 'react';
import { FlaskConical, ArrowRight } from 'lucide-react';
import { isBackendConfigured } from '../../services/apiContract';
import { useAppContext } from '../../contexts/AppContext';

export default function DemoBanner({ onNavigateAbout }) {
  const { t } = useAppContext();
  if (isBackendConfigured()) {
    return null;
  }

  return (
    <div className="demo-banner" role="status">
      <div className="demo-banner-main">
        <FlaskConical size={18} className="demo-banner-icon" />
        <span>
          <strong>{t('common.demoBannerTitle')}:</strong> {t('common.demoBanner')}
        </span>
      </div>
      {onNavigateAbout && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onNavigateAbout}>
          {t('common.apiIntegrationStatus')}
          <ArrowRight size={14} />
        </button>
      )}
    </div>
  );
}
