// A single dashboard metric tile in the admin spec-sheet vocabulary: a mono micro-label
// over a large display numeral, on a flat zero-radius card. Presentational only.
import { Card } from '@/components/ui/card';

interface StatCardProps {
  label: string;
  /** Preformatted value (e.g. a count or a currency string). */
  value: string;
}

export function StatCard({ label, value }: StatCardProps): React.JSX.Element {
  return (
    <Card className="gap-3 rounded-none border-border py-0 shadow-none">
      <div className="flex flex-col gap-3 p-5">
        <span className="font-mono text-[11px] tracking-widest text-concrete uppercase">
          {label}
        </span>
        <span className="font-display text-4xl font-extrabold tracking-tight text-ink tabular-nums">
          {value}
        </span>
      </div>
    </Card>
  );
}
