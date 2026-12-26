interface DashboardHeaderProps {
  heading: string;
  text?: string;
  children?: React.ReactNode;
}

export function DashboardHeader({
  heading,
  text,
  children,
}: DashboardHeaderProps) {
  return (
    <div className="relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-blue-400/10 bg-gradient-to-r from-slate-950/90 via-slate-900/80 to-indigo-950/55 px-5 py-5 shadow-lg shadow-blue-950/20 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="pointer-events-none absolute -left-16 -top-20 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="relative grid gap-1.5">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          {heading}
        </h1>
        {text && (
          <p className="max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
            {text}
          </p>
        )}
      </div>
      {children && <div className="relative flex items-center gap-3">{children}</div>}
    </div>
  );
}
