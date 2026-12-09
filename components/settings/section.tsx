import type * as React from "react";

/** One card per settings area: a title, a line of context, then the controls. */
export function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="surface rounded-3xl border border-relay-card-border p-4 sm:p-5">
      <div className="mb-4">
        <h2 className="text-[15px] font-semibold text-relay-text-1">{title}</h2>
        {description ? (
          <p className="mt-1 text-[12.5px] leading-relaxed text-relay-text-3">{description}</p>
        ) : null}
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}
