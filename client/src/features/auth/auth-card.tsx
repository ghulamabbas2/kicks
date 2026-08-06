// The framed panel that wraps the auth forms — styled as a shoebox "intake label":
// an ink header strip with a mono form code over a bordered paper body. This is the
// signature that ties the auth screens to the storefront's spec-sheet language.
interface AuthCardProps {
  eyebrow: string;
  title: React.ReactNode;
  formCode: string;
  children: React.ReactNode;
}

export function AuthCard({ eyebrow, title, formCode, children }: AuthCardProps): React.JSX.Element {
  return (
    <div className="w-full border border-ink/15 bg-card shadow-sm">
      {/* Label header strip */}
      <div className="flex items-center justify-between bg-ink px-5 py-3 text-paper">
        <span className="flex items-center gap-2 font-mono text-xs tracking-widest uppercase">
          <span className="text-orange" aria-hidden="true">
            ◆
          </span>
          {eyebrow}
        </span>
        <span className="font-mono text-[11px] tracking-widest text-paper/60 uppercase">
          {formCode}
        </span>
      </div>

      <div className="px-5 py-6 sm:px-7 sm:py-8">
        <h1 className="font-display text-3xl leading-[0.95] font-extrabold tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
