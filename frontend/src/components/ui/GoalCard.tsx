import { ProgressBar } from './ProgressBar';

interface GoalCardProps {
  name: string;
  targetAmount: number;
  currentAmount: number;
  progress: number;
  status: string;
  deadline?: string | null;
}

export const GoalCard = ({ name, targetAmount, currentAmount, progress, status, deadline }: GoalCardProps) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-lg font-semibold text-slate-800">{name}</h4>
          <p className="text-sm text-slate-500">Target: ${targetAmount.toLocaleString()}</p>
        </div>
        <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-600">
          {status.replace('_', ' ')}
        </span>
      </div>
      <div className="mt-4">
        <ProgressBar value={progress} />
        <div className="mt-2 flex items-center justify-between text-sm text-slate-500">
          <span>Saved: ${currentAmount.toLocaleString()}</span>
          <span>{progress.toFixed(0)}%</span>
        </div>
        {deadline && <p className="mt-2 text-xs text-slate-400">Deadline: {deadline}</p>}
      </div>
    </div>
  );
};
