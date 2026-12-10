import React from 'react';

/** Indicador de movimento: ▲ +N (subiu), ▼ −N (caiu) ou — (sem mudança). */
export const Movement: React.FC<{ value: number }> = ({ value }) => {
  if (value > 0) {
    return (
      <span className="fnp-move fnp-move--up" title={`Subiu ${value} posição(ões)`}>
        ▲ +{value}
      </span>
    );
  }
  if (value < 0) {
    return (
      <span className="fnp-move fnp-move--down" title={`Caiu ${-value} posição(ões)`}>
        ▼ −{-value}
      </span>
    );
  }
  return (
    <span className="fnp-move fnp-move--same" title="Sem mudança">
      —
    </span>
  );
};
