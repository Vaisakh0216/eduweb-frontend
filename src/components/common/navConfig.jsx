import {
  HomeOutlined,
  SchoolOutlined,
  PaymentsOutlined,
  HandshakeOutlined,
  PeopleOutline,
  AccountBalanceOutlined,
  MenuBookOutlined,
  ReceiptLongOutlined,
  MenuBook,
  SavingsOutlined,
  ConfirmationNumberOutlined,
  PieChartOutline,
  ManageAccountsOutlined,
  StoreOutlined,
} from "@mui/icons-material";
import { useAuth } from "../../context/AuthContext";

// Flat, icon-led navigation grouped into a few plain sections.
// The first group has no label, like the main links in the design.
const groups = [
  {
    key: "main",
    label: "",
    items: [
      { text: "Dashboard", path: "/dashboard", icon: <HomeOutlined />, superAdminOnly: true },
      { text: "Admissions", path: "/admissions", icon: <SchoolOutlined />, staffVisible: true },
      { text: "Payments", path: "/payments", icon: <PaymentsOutlined /> },
      { text: "Agent Payments", path: "/agent-payments", icon: <HandshakeOutlined />, superAdminOnly: true },
    ],
  },
  {
    key: "accounts",
    label: "Accounts",
    items: [
      { text: "Daybook", path: "/daybook", icon: <MenuBookOutlined /> },
      { text: "Cashbook", path: "/cashbook", icon: <MenuBook /> },
      { text: "Petty Cash", path: "/petty-cash", icon: <SavingsOutlined />, staffVisible: true },
      { text: "Vouchers", path: "/vouchers", icon: <ConfirmationNumberOutlined /> },
      { text: "GOC", path: "/goc", icon: <PieChartOutline />, superAdminOnly: true },
    ],
  },
  {
    key: "masters",
    label: "Masters",
    superAdminOnly: true,
    items: [
      { text: "Agents", path: "/agents", icon: <PeopleOutline />, superAdminOnly: true },
      { text: "Colleges", path: "/colleges", icon: <AccountBalanceOutlined />, superAdminOnly: true },
      { text: "Courses", path: "/courses", icon: <ReceiptLongOutlined />, superAdminOnly: true },
    ],
  },
  {
    key: "administration",
    label: "Settings",
    superAdminOnly: true,
    items: [
      { text: "Users", path: "/users", icon: <ManageAccountsOutlined />, superAdminOnly: true },
      { text: "Branches", path: "/branches", icon: <StoreOutlined />, superAdminOnly: true },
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
