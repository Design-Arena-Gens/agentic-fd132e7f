interface AlertCardProps {
  title: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  message: string;
}

const severityStyles: Record<AlertCardProps['severity'], string> = {
  LOW: 'border-slate-200 bg-slate-50 text-slate-700',
  MEDIUM: 'border-amber-200 bg-amber-50 text-amber-700',
  HIGH: 'border-rose-200 bg-rose-50 text-rose-700',
};

export const AlertCard = ({ title, severity, message }: AlertCardProps) => {
  return (
    <div className={`rounded-xl border p-4 shadow-sm ${severityStyles[severity]}`}>
      <p className="text-xs font-semibold uppercase tracking-wide">{severity} PRIORITY</p>
      <h4 className="mt-1 text-base font-semibold">{title}</h4>
      <p className="mt-2 text-sm leading-5">{message}</p>
    </div>
  );
};
