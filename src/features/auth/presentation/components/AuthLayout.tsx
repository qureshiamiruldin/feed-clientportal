import type { ReactNode } from 'react';
import { CheckCircle2, Layers } from 'lucide-react';
import { APP_NAME } from '@/core/config/app';

const BENEFITS = [
  'Every product checked against Google’s feed rules',
  'See what was fixed, and what still needs attention',
  'Compare original values with what goes into the feed',
];

/** Simple CSS illustration: product rows passing checks. */
function RowsIllustration() {
  const rows = [
    { w: 'w-3/4', ok: true }, { w: 'w-2/3', ok: true }, { w: 'w-5/6', ok: false }, { w: 'w-1/2', ok: true }, { w: 'w-3/5', ok: true },
  ];
  return (
    <div aria-hidden className="rounded-lg border border-white/15 bg-white/5 p-4 backdrop-blur-sm">
      <div className="mb-3 flex gap-1.5"><span className="h-2 w-2 rounded-full bg-white/30" /><span className="h-2 w-2 rounded-full bg-white/30" /><span className="h-2 w-2 rounded-full bg-white/30" /></div>
      <div className="space-y-2.5">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="h-7 w-7 shrink-0 rounded-md bg-white/15" />
            <div className="flex-1 space-y-1.5"><div className={`h-2 rounded-full bg-white/40 ${r.w}`} /><div className="h-2 w-1/3 rounded-full bg-white/20" /></div>
            <span className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold ${r.ok ? 'bg-emerald-400 text-emerald-950' : 'bg-amber-300 text-amber-950'}`}>{r.ok ? '✓' : '!'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-bg">
      <aside className="relative hidden w-[45%] flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-800 to-teal-800 p-10 text-white lg:flex">
        <div className="flex items-center gap-2 text-lg font-semibold"><Layers className="h-5 w-5" /> {APP_NAME}</div>
        <div className="max-w-md space-y-8">
          <h1 className="text-3xl font-semibold leading-tight">See your product feed the way Google sees it</h1>
          <ul className="space-y-3">
            {BENEFITS.map((b) => (
              <li key={b} className="flex items-start gap-2 text-white/85"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" /> {b}</li>
            ))}
          </ul>
          <RowsIllustration />
        </div>
        <p className="text-xs text-white/60">© {new Date().getFullYear()} {APP_NAME}</p>
      </aside>
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-[400px]">
          <div className="mb-6 flex items-center gap-2 text-lg font-semibold text-primary lg:hidden"><Layers className="h-5 w-5" /> {APP_NAME}</div>
          <div className="rounded-lg border border-border bg-surface p-6 sm:p-8">
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mb-6 mt-1 text-sm text-muted">{subtitle}</p>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
