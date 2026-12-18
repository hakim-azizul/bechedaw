import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// Small round profile image, or the first letter of the name when there is none.
export function UserAvatar({ user }: { user: { name: string; profileImage: string | null } }) {
  return (
    <Avatar className="size-9">
      {/* Cloudinary sends a small square version instead of the full photo. */}
      <AvatarImage src={user.profileImage?.replace("/upload/", "/upload/c_fill,w_96,h_96,q_auto/")} alt="" />
      <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}
