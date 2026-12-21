import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { ReasonDialog } from "@/components/reason-dialog";
import { api } from "@/lib/api";

// For admins: bans the user, or unbans someone who is banned.
export function BanDialog({
  user: { _id, name, isBanned },
  ...dialog
}: {
  user: { _id: string; name: string; isBanned: boolean };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();

  async function send(action: "ban" | "unban", message: string, body?: object) {
    await api(`/users/${_id}/${action}`, "POST", body);
    toast.success(message);
    router.refresh();
  }

  if (isBanned) {
    return (
      <ConfirmDialog
        {...dialog}
        title="Unban this user?"
        text={`${name} can log in again, and their listings are back on the site. Cancelled orders stay cancelled.`}
        action="Unban"
        variant="default"
        onConfirm={() => send("unban", "User unbanned.")}
      />
    );
  }
  return (
    <ReasonDialog
      {...dialog}
      title="Ban this user?"
      text={`${name} can no longer use the site. Their listings are hidden and their unpaid orders are cancelled. Paid orders continue. Only admins see the reason.`}
      action="Ban"
      onConfirm={(reason) => send("ban", "User banned.", { reason })}
    />
  );
}
