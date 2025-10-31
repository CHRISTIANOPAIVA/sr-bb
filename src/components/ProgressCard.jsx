import React from 'react';
import { BarChart3, Clock } from 'lucide-react';

const ProgressCard = ({
  disciplinaAtivaLabel,
  topicoAtualLabel,
  topicosResumoLabel,
  userProgress,
  etapaPercentual,
  progressoBadgeLabel,
  curriculumError,
  curriculoDisponivel,
  formatDateTime
}) => {
  return (
    <div className="progress-card">
      <div className="progress-card__row">
        <span>Disciplina ativa</span>
        <strong>{disciplinaAtivaLabel}</strong>
      </div>
      <div className="progress-card__row">
        <span>Tópico atual</span>
        <strong>{topicoAtualLabel}</strong>
      </div>
      <div className="progress-card__row">
        <span>Tópicos concluídos</span>
        <strong>{topicosResumoLabel}</strong>
      </div>
      <div className="progress-card__meter">
        <div className="progress-card__meter-top">
          <span>Etapa da lição</span>
          <span>{userProgress.etapaAtual > 0 ? `${Math.min(userProgress.etapaAtual, 3)}/3` : '0/3'}</span>
        </div>
        <div className="progress-card__bar">
          <div className="progress-card__bar-fill" style={{ width: `${etapaPercentual}%` }} />
        </div>
      </div>
      <div className="progress-card__badge">
        <BarChart3 size={16} />
        <span>{progressoBadgeLabel}</span>
      </div>
      {curriculumError && (
        <p className="progress-card__warning">
          ⚠️ Não foi possível carregar o curriculum.txt.
        </p>
      )}
      {curriculoDisponivel ? (
        userProgress.topicosEstudados.length > 0 ? (
          <div className="progress-card__completed">
            <span>Últimos tópicos concluídos</span>
            <ul>
              {userProgress.topicosEstudados.slice(-3).reverse().map((item, index) => (
                <li key={`${item.topico}-${index}`}>
                  {item.topico}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="progress-card__empty">
            Nenhum tópico concluído ainda. Use <strong>/continue</strong> até finalizar a lição.
          </p>
        )
      ) : (
        <p className="progress-card__empty">
          {curriculumError
            ? 'Não é possível calcular o progresso sem acessar o curriculum.txt.'
            : 'Aguarde o carregamento do currículo para acompanhar o progresso.'}
        </p>
      )}
    </div>
  );
};

export default ProgressCard;
