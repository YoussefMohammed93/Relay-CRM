import { SignOutButton } from "@/components/shell/sign-out";

export function Topbar({
  name,
  role,
  email,
}: {
  name: string;
  role: string;
  email: string;
}) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex items-center justify-between gap-4 px-1 pb-2">
      <p className="text-[11px] uppercase tracking-[0.14em] text-relay-text-3">
        {role === "ADMIN" ? "Admin" : "Rep"}
      </p>
      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="text-sm text-relay-text-1">{name}</p>
          <p className="text-[11px] text-relay-text-3">{email}</p>
        </div>
        <span className="grid size-9 place-items-center rounded-full bg-relay-accent-soft text-xs font-semibold text-relay-text-1">
          {initials}
        </span>
        <SignOutButton />
      </div>
    </div>
  );
}
