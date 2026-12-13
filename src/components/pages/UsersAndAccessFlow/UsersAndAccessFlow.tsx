import { useState } from "react";
import { UserDetailPage } from "../UserDetailPage/UserDetailPage";
import { UsersPage } from "../UsersPage/UsersPage";
import { ViewAsPage } from "../ViewAsPage/ViewAsPage";

type Screen = { name: "users" } | { name: "user"; userId: string } | { name: "view-as"; userId: string };

/** F3 end to end: Users → User detail → View as, with in-page navigation (the pages are the same as alone). */
export function UsersAndAccessFlow({ now }: { now?: () => number }) {
  const [screen, setScreen] = useState<Screen>({ name: "users" });
  if (screen.name === "user")
    return <UserDetailPage userId={screen.userId} onBack={() => setScreen({ name: "users" })} onViewAs={(userId) => setScreen({ name: "view-as", userId })} />;
  if (screen.name === "view-as") return <ViewAsPage userId={screen.userId} now={now} onExit={() => setScreen({ name: "user", userId: screen.userId })} />;
  return <UsersPage onOpenUser={(userId) => setScreen({ name: "user", userId })} />;
}
