import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { errorMessage, logout } from "@/lib/api";

export function useLogout() {
  const router = useRouter();

  return async () => {
    try {
      await logout();
      toast.success("You are logged out.");
      router.push("/");
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };
}
