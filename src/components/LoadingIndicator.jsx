import React from 'react';

const LoadingIndicator = () => (
  <article className="message message--assistant">
    <div className="message__bubble message__bubble--assistant message__bubble--loading">
      <div className="typing-indicator">
        <span className="typing-dot typing-dot--one" />
        <span className="typing-dot typing-dot--two" />
        <span className="typing-dot typing-dot--three" />
      </div>
      <span className="typing-label">Sr. BB está pensando...</span>
    </div>
  </article>
);

export default LoadingIndicator;
