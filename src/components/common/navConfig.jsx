import {
  SpaceDashboardOutlined as OverviewIcon,
  WorkOutline as OperationsIcon,
  LibraryBooksOutlined as MastersIcon,
  AccountBalanceWalletOutlined as AccountsIcon,
  AdminPanelSettingsOutlined as AdminIcon,
} from "@mui/icons-material";
import { useAuth } from "../../context/AuthContext";

const groups = [
  {
    key: "overview",
    label: "Overview",
    icon: <OverviewIcon />,
    items: [{ text: "Dashboard", path: "/dashboard", superAdminOnly: true }],
  },
  {
    key: "operations",
    label: "Operations",
    icon: <OperationsIcon />,
    items: [
      { text: "Admissions", path: "/admissions", staffVisible: true },
      { text: "Payments", path: "/payments" },
      { text: "Agent Payments", path: "/agent-payments", superAdminOnly: true },
    ],
  },
  {
    key: "masters",
    label: "Masters",
    icon: <MastersIcon />,
    superAdminOnly: true,
    items: [
      { text: "Agents", path: "/agents", superAdminOnly: true },
      { text: "Colleges", path: "/colleges", superAdminOnly: true },
      { text: "Courses", path: "/courses", superAdminOnly: true },
    ],
  },
  {
    key: "accounts",
    label: "Accounts",
    icon: <AccountsIcon />,
    items: [
      { text: "Daybook", path: "/daybook" },
      { text: "Cashbook", path: "/cashbook" },
      { text: "Petty Cash", path: "/petty-cash", staffVisible: true },
      { text: "Vouchers", path: "/vouchers" },
    ],
  },
  {
    key: "administration",
    label: "Administration",
    icon: <AdminIcon />,
    superAdminOnly: true,
    items: [
      { text: "Users", path: "/users", superAdminOnly: true },
      { text: "Branches", path: "/branches", superAdminOnly: true },
    ],
  },
];

export const isPathActive = (pathname, path) =>
  pathname === path || (path !== "/dashboard" && pathname.startsWith(path));

// Navigation groups filtered to what the current user's role may see
export const useNavGroups = () => {
  const { isSuperAdmin, isAdmin, isStaff } = useAuth();

  const isItemVisible = (item) => {
    if (item.superAdminOnly && !isSuperAdmin) return false;
    if (item.adminOnly && !isSuperAdmin && !isAdmin) return false;
    if (isStaff && !isSuperAdmin && !isAdmin && !item.staffVisible) return false;
    return true;
  };

  return groups
    .filter((g) => {
      if (g.superAdminOnly && !isSuperAdmin) return false;
      return g.items.some(isItemVisible);
    })
    .map((g) => ({ ...g, items: g.items.filter(isItemVisible) }));
};
