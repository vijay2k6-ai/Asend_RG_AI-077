import React from 'react';
import { buildHighlightedSegments } from '../../utils/formatters';

export default function HighlightedContent({
  content,
  suspiciousPhrases,
  urlIndicators,
  showLegend = true
}) {
  const segments = buildHighlightedSegments(content, suspiciousPhrases, urlIndicators);

  return (
    <div>
      {showLegend && (
        <div className="highlight-legend">
          <span className="highlight-legend-item">
            <span className="legend-chip phrase" />
            Suspicious Phrase
          </span>
          <span className="highlight-legend-item">
            <span className="legend-chip url" />
            URL Indicator
          </span>
        </div>
      )}
      <div className="highlighted-box">
        {segments.map((segment, index) => {
          if (!segment.highlighted) {
            return <React.Fragment key={index}>{segment.text}</React.Fragment>;
          }

          const className = segment.highlightType === 'url' ? 'hl-url' : 'hl-phrase';
          const title =
            segment.highlightType === 'url'
              ? 'Detected URL indicator'
              : 'Flagged suspicious phrase';

          return (
            <mark key={index} className={className} title={title}>
              {segment.text}
            </mark>
          );
        })}
      </div>
    </div>
  );
}
