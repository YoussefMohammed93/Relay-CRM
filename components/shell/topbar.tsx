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
      <GlobalSearch />
      <div className="ml-auto flex items-center gap-2">
        <UserMenu name={name} email={email} role={role} avatarColor={avatarColor} />
      </div>
    </div>
  );
}
