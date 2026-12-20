import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { Badge } from './badge';

export type Severity = 'error' | 'warning' | 'healthy';

const MAP = {
  error: { label: 'Error', variant: 'danger', Icon: XCircle },
  warning: { label: 'Warning', variant: 'warning', Icon: AlertTriangle },
  healthy: { label: 'Healthy', variant: 'success', Icon: CheckCircle2 },
} as const;

export function SeverityBadge({ severity }: { severity: Severity }) {
  const { label, variant, Icon } = MAP[severity];
  return (
    <Badge variant={variant}>
      <Icon className="h-3 w-3" aria-hidden />
      {label}
    </Badge>
  );
}
