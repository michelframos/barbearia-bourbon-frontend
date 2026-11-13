import type { ReactNode } from 'react'

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-svh items-center justify-center px-4 py-10">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 50% -10%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 55%), radial-gradient(circle at 1px 1px, color-mix(in srgb, #fff 4%, transparent) 1px, transparent 0)',
          backgroundSize: 'auto, 24px 24px',
        }}
      />

      <div className="relative w-full max-w-md animate-fade-in">
        <div className="mb-8 text-center">
          <p className="font-display text-3xl text-[var(--accent)]">Bourbon</p>
          <p className="mt-1 text-xs uppercase tracking-[0.22em] text-[var(--foreground-muted)]">
            Barbearia
          </p>
        </div>
        {children}
      </div>
    </div>
  )
}
