import React from 'react';
import { CheckCircleIcon, TargetIcon } from './icons';
import { formatAmount, type DailyGoal } from './model';

export const GoalBar: React.FC<DailyGoal> = ({ current, target, goalMet }) => {
  const ratio = target > 0 ? current / target : 0;
  const percent = Math.max(0, Math.min(100, Math.round(ratio * 100)));
  const reached = goalMet || (target > 0 && current >= target);

  return (
    <section className="fnp-card fnp-goal" aria-label="Meta diária">
      <span className="fnp-goal-title">
        <TargetIcon size={30} className="fnp-goal-icon" />
        Meta diária
      </span>
      <div className="fnp-goal-bar">
        <div className="fnp-goal-values">
          <span>
            {formatAmount(current)} / {formatAmount(target)}
          </span>
          <span className="fnp-goal-percent">{percent}%</span>
        </div>
        <div
          className="fnp-goal-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div className={`fnp-goal-fill${reached ? ' fnp-goal-fill--done' : ''}`} style={{ width: `${percent}%` }} />
        </div>
      </div>
      {reached ? (
        <span className="fnp-goal-badge fnp-goal-badge--done">
          <CheckCircleIcon size={20} /> Meta alcançada!
        </span>
      ) : (
        <span className="fnp-goal-badge">
          Faltam {formatAmount(Math.max(target - current, 0))}
        </span>
      )}
    </section>
  );
};
