import type { ReactNode } from "react";
import type { ReadinessBand, RiskLevel } from "@/lib/dsamm/types";

export function Card({ title, children, actions }: { title?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-surface p-5 shadow-sm">
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {title && <h2 className="text-lg font-semibold">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

type ButtonProps = {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  type?: "button" | "submit";
  disabled?: boolean;
};

export function Button({ children, onClick, variant = "primary", type = "button", disabled = false }: ButtonProps) {
  const style =
    variant === "primary"
      ? "bg-brand text-brand-contrast hover:opacity-90"
      : "border border-border bg-surface hover:bg-background";
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${style}`}
    >
      {children}
    </button>
  );
}

const RISK_STYLE: Record<RiskLevel, string> = {
  low: "bg-risk-low",
  medium: "bg-risk-medium",
  high: "bg-risk-high",
  critical: "bg-risk-critical",
};

export function RiskChip({ risk }: { risk: RiskLevel }) {
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold capitalize text-white ${RISK_STYLE[risk]}`}>
      {risk}
    </span>
  );
}

export function riskBarClass(risk: RiskLevel): string {
  return RISK_STYLE[risk];
}

const BAND_STYLE: Record<ReadinessBand, string> = {
  "Insufficient data": "border-border",
  "Not ready": "border-risk-critical",
  Emerging: "border-risk-high",
  "Ready with caveats": "border-risk-medium",
  Ready: "border-risk-low",
};

export function OverallBadge({ index, band, capped }: { index: number | null; band: ReadinessBand; capped: boolean }) {
  return (
    <div className={`flex items-center gap-4 rounded-xl border-4 bg-surface p-4 ${BAND_STYLE[band]}`}>
      <div className="text-4xl font-bold tabular-nums">{index ?? "—"}</div>
      <div>
        <div className="text-xs uppercase tracking-wide text-muted">AI readiness index / 100</div>
        <div className="text-lg font-semibold">{band}</div>
        {capped && <div className="text-xs text-muted">Capped by a weak critical foundation</div>}
      </div>
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand";

export function Tabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: T; label: string }[];
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <nav className="no-print mb-6 flex flex-wrap gap-2 border-b border-border">
      {tabs.map((tab, i) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`-mb-px border-b-2 px-3 py-2 text-sm ${
            active === tab.id ? "border-brand font-semibold text-brand" : "border-transparent text-muted hover:text-foreground"
          }`}
        >
          {i + 1}. {tab.label}
        </button>
      ))}
    </nav>
  );
}
