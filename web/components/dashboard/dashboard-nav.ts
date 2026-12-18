import {
  ArrowLeftRightIcon,
  ClipboardListIcon,
  HeartIcon,
  LayoutDashboardIcon,
  PackageIcon,
  ShapesIcon,
  ShieldCheckIcon,
  StarIcon,
  StoreIcon,
  TagIcon,
  TruckIcon,
  UserIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import type { Session } from "@/lib/session";

// `also` is another path that belongs to the same item.
type NavItem = { href: string; label: string; icon: LucideIcon; also?: string };
export type NavGroup = { label?: string; items: NavItem[] };

const reviews = { href: "/dashboard/user/reviews", label: "My Reviews", icon: StarIcon };
const wishlist = { href: "/dashboard/user/wishlist", label: "Wishlist", icon: HeartIcon };

const buyer: NavItem[] = [
  { href: "/dashboard/user", label: "Overview", icon: LayoutDashboardIcon },
  { href: "/dashboard/user/orders", label: "My Orders", icon: PackageIcon },
  reviews,
  wishlist,
];
const buyerProfile = { href: "/dashboard/user/profile", label: "Profile", icon: UserIcon };

const admin: NavItem[] = [
  { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboardIcon },
  { href: "/dashboard/admin/users", label: "Manage Users", icon: UsersIcon },
  { href: "/dashboard/admin/sellers", label: "Manage Sellers", icon: StoreIcon },
  { href: "/dashboard/admin/listings", label: "Manage Listings", icon: TagIcon },
  { href: "/dashboard/admin/categories", label: "Manage Categories", icon: ShapesIcon },
  { href: "/dashboard/admin/orders", label: "Manage Orders", icon: ClipboardListIcon },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: ArrowLeftRightIcon },
  { href: "/dashboard/admin/reviews", label: "Manage Reviews", icon: StarIcon },
  { href: "/dashboard/admin/profile", label: "Profile", icon: UserIcon },
];

// The sidebar links of each role (docs/product/dashboards-spec.md).
export function dashboardNav({ role, sellerStatus }: Session): NavGroup[] {
  if (role === "admin") return [{ items: admin }];

  if (role === "user") {
    const becomeSeller = { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: StoreIcon };
    return [{ items: [...buyer, becomeSeller, buyerProfile] }];
  }

  if (sellerStatus !== "approved") {
    const status = { href: "/dashboard/seller", label: "Seller Status", icon: ShieldCheckIcon };
    return [{ items: [status] }, { label: "Buying", items: [...buyer, buyerProfile] }];
  }

  return [
    {
      label: "Selling",
      items: [
        { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboardIcon },
        { href: "/dashboard/seller/listings", label: "My Listings", icon: TagIcon },
        { href: "/dashboard/seller/sales", label: "My Sales", icon: TruckIcon },
      ],
    },
    {
      label: "Buying",
      items: [
        {
          href: "/dashboard/seller/purchases",
          label: "My Purchases",
          icon: PackageIcon,
          also: "/dashboard/user/orders",
        },
        reviews,
        wishlist,
      ],
    },
    { label: "Account", items: [{ href: "/dashboard/seller/profile", label: "Profile", icon: UserIcon }] },
  ];
}

// An overview page is active only on its exact path; the others also on the pages below them.
export function isActive({ href, also }: NavItem, pathname: string) {
  if (pathname === href) return true;
  const isOverview = href.split("/").length === 3;
  return [href, also].some((path) => path && !isOverview && pathname.startsWith(`${path}/`));
}
