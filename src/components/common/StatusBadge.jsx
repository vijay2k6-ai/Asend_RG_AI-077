import React from 'react';
import { ShieldCheck, AlertTriangle, ShieldAlert } from 'lucide-react';
import { CLASSIFICATIONS } from '../../data/demoData';

export default function StatusBadge({ classification }) {
  if (classification === CLASSIFICATIONS.SAFE) {
    return (
      <span className="status-badge safe">
        <ShieldCheck size={14} />
        Safe
      </span>
    );
  }

  if (classification === CLASSIFICATIONS.FRAUDULENT) {
    return (
      <span className="status-badge fraud">
        <ShieldAlert size={14} />
        Potentially Fraudulent
      </span>
    );
  }

  return (
    <span className="status-badge suspicious">
      <AlertTriangle size={14} />
      Suspicious
    </span>
  );
}
