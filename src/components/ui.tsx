import { useEffect, useRef } from 'react';
import { cn } from '../lib/utils';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

/* -------------------------------------------------------------------------
   Botão
   ------------------------------------------------------------------------- */

type Variant = 'primary' | 'soft' | 'outline' | 'ghost' | 'ok' | 'danger' | 'gold';
type Size = 'sm' | 'md' | 'lg';

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-primary text-on-primary shadow-lift hover:bg-primary-strong active:translate-y-px disabled:hover:bg-primary',
  soft: 'bg-primary-soft text-primary hover:bg-primary/15 active:translate-y-px',
  outline: 'bg-surface text-ink border border-line-strong hover:border-primary hover:text-primary',
  ghost: 'text-ink-soft hover:bg-surface-2 hover:text-ink',
  ok: 'bg-ok text-white hover:brightness-110',
  danger: 'bg-bad text-white hover:brightness-110',
  gold: 'bg-gold text-white hover:brightness-110',
};

const SIZES: Record<Size, string> = {
  sm: 'h-9 px-3 text-sm gap-1.5',
  md: 'h-11 px-4 text-body gap-2',
  lg: 'h-13 px-6 text-body gap-2.5',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconRight?: ReactNode;
  block?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  block,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center rounded-full font-semibold font-display tracking-tight',
        'transition-[background-color,color,border-color,transform,box-shadow,opacity] duration-180 ease-[cubic-bezier(.22,1,.36,1)]',
        'disabled:opacity-45 disabled:cursor-not-allowed',
        VARIANTS[variant],
        SIZES[size],
        block && 'w-full',
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
      {iconRight}
    </button>
  );
}

/* -------------------------------------------------------------------------
   Superfícies
   ------------------------------------------------------------------------- */

export function Panel({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-card border border-line bg-surface shadow-soft', className)}
      {...rest}
    >
      {children}
    </div>
  );
}

export function SectionTitle({
  children,
  hint,
  className,
}: {
  children: ReactNode;
  hint?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3', className)}>
      <h2 className="text-h2 font-display font-bold text-ink">{children}</h2>
      {hint ? <p className="text-sm text-muted">{hint}</p> : null}
    </div>
  );
}

/* -------------------------------------------------------------------------
   Segmented control (radiogroup acessível)
   ------------------------------------------------------------------------- */

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  size = 'md',
  className,
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const move = (delta: number) => {
    const i = options.findIndex((o) => o.value === value);
    const next = options[(i + delta + options.length) % options.length]!;
    onChange(next.value);
  };
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('flex flex-wrap gap-1 rounded-full border border-line bg-surface-2 p-1', className)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          move(1);
        }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          move(-1);
        }
      }}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex-1 min-w-[86px] rounded-full font-semibold font-display transition-[background-color,color,box-shadow] duration-180 ease-[cubic-bezier(.22,1,.36,1)]',
              size === 'sm' ? 'px-3 py-1.5 text-sm' : 'px-3.5 py-2 text-body',
              active
                ? 'bg-primary text-on-primary shadow-soft'
                : 'text-ink-soft hover:bg-surface hover:text-ink',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------
   Interruptor
   ------------------------------------------------------------------------- */

export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-line bg-surface px-4 py-3 text-start transition-[border-color,background-color] duration-180 ease-[cubic-bezier(.22,1,.36,1)] hover:border-primary"
    >
      <span>
        <span className="block font-display font-semibold text-ink">{label}</span>
        {description ? <span className="block text-sm text-muted">{description}</span> : null}
      </span>
      <span
        aria-hidden
        className={cn(
          'relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200',
          checked ? 'bg-primary' : 'bg-line-strong',
        )}
      >
        <span
          className={cn(
            'absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ease-[cubic-bezier(.22,1,.36,1)]',
            checked ? 'translate-x-6' : 'translate-x-1',
          )}
        />
      </span>
    </button>
  );
}

/* -------------------------------------------------------------------------
   Cartão selecionável (conteúdos)
   ------------------------------------------------------------------------- */

export function SelectTile({
  selected,
  onToggle,
  title,
  meta,
  description,
  index,
}: {
  selected: boolean;
  onToggle: () => void;
  title: string;
  meta: string;
  description: string;
  index: number;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={selected}
      onClick={onToggle}
      className={cn(
        'group flex w-full items-start gap-3 rounded-2xl border p-3.5 text-start transition-[background-color,border-color,box-shadow,transform] duration-180 ease-[cubic-bezier(.22,1,.36,1)]',
        selected
          ? 'border-primary bg-primary-soft shadow-soft'
          : 'border-line bg-surface hover:border-line-strong hover:bg-surface-2',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border text-sm font-bold tnum transition-colors duration-180',
          selected ? 'border-primary bg-primary text-on-primary' : 'border-line-strong text-muted',
        )}
      >
        {selected ? '✓' : index}
      </span>
      <span className="min-w-0">
        <span className="block font-display font-semibold text-ink">{title}</span>
        <span className="block text-sm text-muted">{meta}</span>
        <span className="mt-1 block text-sm text-ink-soft">{description}</span>
      </span>
    </button>
  );
}

/* -------------------------------------------------------------------------
   Diálogo (native dialog)
   ------------------------------------------------------------------------- */

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  width = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={cn(
        'm-auto w-[min(94vw,36rem)] rounded-card border border-line bg-surface p-0 text-ink shadow-lift backdrop:bg-ink/50',
        open && 'anim-pop',
        width,
      )}
    >
      <div className="p-5">
        <h2 className="text-h2 font-display font-bold">{title}</h2>
        <div className="mt-2 text-body text-ink-soft">{children}</div>
      </div>
      {footer ? <div className="flex flex-wrap justify-end gap-2 border-t border-line bg-surface-2 p-4">{footer}</div> : null}
    </dialog>
  );
}

/* -------------------------------------------------------------------------
   Progresso
   ------------------------------------------------------------------------- */

export function Progress({ value, tone = 'primary', className }: { value: number; tone?: 'primary' | 'ok' | 'bad' | 'gold' | 'info'; className?: string }) {
  const tones = {
    primary: 'bg-primary',
    ok: 'bg-ok',
    bad: 'bg-bad',
    gold: 'bg-gold',
    info: 'bg-info',
  } as const;
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(value * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-line', className)}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-300 ease-[cubic-bezier(.22,1,.36,1)]', tones[tone])}
        style={{ width: `${Math.min(100, Math.max(0, value * 100))}%` }}
      />
    </div>
  );
}

/** Destaque numérico grande (usado em painéis de resultado). */
export function Metric({
  label,
  value,
  hint,
  tone = 'ink',
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: 'ink' | 'primary' | 'ok' | 'bad' | 'gold' | 'info';
}) {
  const colors = {
    ink: 'text-ink',
    primary: 'text-primary',
    ok: 'text-ok',
    bad: 'text-bad',
    gold: 'text-gold',
    info: 'text-info',
  } as const;
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className={cn('mt-1 font-display text-h2 font-bold tnum leading-tight', colors[tone])}>{value}</p>
      {hint ? <p className="mt-0.5 text-sm text-muted">{hint}</p> : null}
    </div>
  );
}
