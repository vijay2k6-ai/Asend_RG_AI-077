import React from 'react';
import GoogleLensScanner from './GoogleLensScanner';

export default function CameraModal({ onClose, onAnalyze }) {
  return (
    <GoogleLensScanner
      isOpen={true}
      onClose={onClose}
      onInsertToDetector={(text) => onAnalyze(text)}
      onAnalysisComplete={(result) => {
        if (result.content) {
          onAnalyze(result.content);
        }
      }}
    />
  );
}
