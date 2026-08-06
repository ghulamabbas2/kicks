// A single labelled form field in the spec-sheet style: a mono uppercase micro-label
// over a zero-radius input, with an inline error message when present.
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface AuthFieldProps extends React.ComponentProps<'input'> {
  id: string;
  label: string;
  error?: string;
}

export function AuthField({
  id,
  label,
  error,
  className,
  ...props
}: AuthFieldProps): React.JSX.Element {
  const errorId = `${id}-error`;
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="font-mono text-[11px] tracking-widest text-concrete uppercase">
        {label}
      </Label>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          'h-11 rounded-none border-ink/20 bg-card px-3 text-base focus-visible:border-orange focus-visible:ring-orange/30 md:text-sm',
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={errorId} className="font-mono text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
