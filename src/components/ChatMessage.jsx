import React from 'react';
import { Clock } from 'lucide-react';

const ChatMessage = ({ message, renderMarkdown, formatTime }) => {
  const isUser = message.role === 'user';

  return (
    <article className={`message ${isUser ? 'message--user' : 'message--assistant'}`}>
      <div
        className={`message__bubble ${isUser ? 'message__bubble--user' : 'message__bubble--assistant'}`}
        dangerouslySetInnerHTML={{ __html: renderMarkdown(message.content) }}
      />
      <div className="message__meta">
        <Clock size={12} />
        <span>{formatTime(message.timestamp)}</span>
      </div>
    </article>
  );
};

export default ChatMessage;
