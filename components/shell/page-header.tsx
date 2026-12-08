export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-relay-text-1">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-relay-text-3">{subtitle}</p> : null}
      </div>
      {action}
    </header>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="glass glass-edge rounded-3xl px-8 py-14 text-center">
      <p className="text-sm font-medium text-relay-text-1">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-relay-text-3">{body}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}
