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
    <header className="border-b border-relay-hairline pb-5">
      <div className="flex items-start justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-relay-text-1">{title}</h1>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {subtitle ? <p className="mt-1 text-sm text-relay-text-3">{subtitle}</p> : null}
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
    <div className="glass border border-relay-card-border rounded-3xl px-8 py-14 text-center">
      <p className="text-sm font-medium text-relay-text-1">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-relay-text-3">{body}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}
