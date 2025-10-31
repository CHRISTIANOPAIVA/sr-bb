import React from 'react';
import { Clock } from 'lucide-react';

const TestHistoryList = ({ latestTests, formatDateTime }) => {
  if (latestTests.length === 0) {
    return (
      <p className="sidebar__empty">
        Nenhum teste respondido ainda. Use <strong>/teste</strong> para praticar.
      </p>
    );
  }

  return (
    <ul className="history-list">
      {latestTests.map((teste, index) => (
        <li key={`${teste.data}-${index}`} className="history-card">
          <div className="history-card__title">{teste.topico || 'Revisão geral'}</div>
          <div className="history-card__subtitle">{teste.disciplina || '---'}</div>
          <div className="history-card__meta">
            <Clock size={12} />
            <span>{formatDateTime(teste.data)}</span>
          </div>
          {typeof teste.nota === 'number' && typeof teste.total === 'number' && (
            <div className="history-card__score">
              <strong>{teste.nota}/{teste.total}</strong>
              {teste.percentual && <span>{teste.percentual}</span>}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
};

export default TestHistoryList;
