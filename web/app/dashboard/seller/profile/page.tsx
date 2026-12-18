import type { Metadata } from "next";
import { ProfileSettings } from "@/components/profile/profile-settings";
import { guardDashboard } from "@/lib/session";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  await guardDashboard("/dashboard/seller/profile");

  return <ProfileSettings />;
}
