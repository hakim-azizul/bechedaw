"use client";

import { useLogout } from "@/components/layout/use-logout";
import { Button } from "@/components/ui/button";

export function LogoutButton() {
  return (
    <Button variant="outline" onClick={useLogout()}>
      Logout
    </Button>
  );
}
