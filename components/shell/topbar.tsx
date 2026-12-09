import Link from "next/link";

import { GlobalSearch } from "@/components/shell/global-search";
import { UserMenu } from "@/components/shell/user-menu";

export function Topbar({
  name,
  role,
  email,
  avatarColor,
}: {
  name: string;
  role: string;
  email: string;
  avatarColor?: string;
}) {
  return (
    <div className="flex items-center gap-3 px-1 pb-2">
      {/* the sidebar is hidden below lg, so the mark rides in the header on phones */}
      <Link href="/dashboard" aria-label="Relay home" className="shrink-0 lg:hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/relay-mark.svg" alt="" width={26} height={26} className="hidden size-[26px] dark:block" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/relay-mark-on-light.svg" alt="" width={26} height={26} className="size-[26px] dark:hidden" />
      </Link>
      <div className="min-w-0 flex-1 lg:contents">
        <GlobalSearch />
      </div>
      <div className="ml-auto flex items-center gap-2">
        <UserMenu name={name} email={email} role={role} avatarColor={avatarColor} />
      </div>
    </div>
  );
}
