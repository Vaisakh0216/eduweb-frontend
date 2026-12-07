import { useLocation, useNavigate } from "react-router-dom";
import {
  Avatar,
  Box,
  ButtonBase,
  Drawer,
  IconButton,
  Tooltip,
  Typography,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { Logout } from "@mui/icons-material";
import { useAuth } from "../../context/AuthContext";
import { tokens } from "../../theme";
import { getInitials } from "../../utils/formatters";
import { useNavGroups, isPathActive } from "./navConfig";
import Logo from "../../assets/Logo.png";

const NavItem = ({ item, active, onClick }) => (
  <ButtonBase
    onClick={onClick}
    sx={{
      width: "100%",
      justifyContent: "flex-start",
      gap: 1.5,
      px: 1.5,
      py: 1.1,
      borderRadius: `${tokens.radius.control}px`,
      fontSize: "0.95rem",
      fontWeight: active ? 600 : 500,
      color: active ? tokens.blueDeep : tokens.ink,
      bgcolor: active ? tokens.blue : "transparent",
      transition: "background-color .15s",
      "&:hover": { bgcolor: active ? tokens.blue : tokens.blueSoft },
      "& svg": { fontSize: 21, color: active ? tokens.blueDeep : "#4A4A46" },
    }}
  >
    {item.icon}
    <Box component="span" sx={{ flex: 1, textAlign: "left" }}>
      {item.text}
    </Box>
  </ButtonBase>
);

const Sidebar = ({ drawerWidth, mobileOpen, onDrawerToggle }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const visibleGroups = useNavGroups();

  const handleNavigation = (path) => {
    navigate(path);
    if (isMobile) onDrawerToggle();
  };

  const fullName =
    user?.fullName || [user?.firstName, user?.lastName].filter(Boolean).join(" ");

  const drawerContent = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: tokens.canvas,
        px: 2,
        py: 3,
      }}
    >
      {/* Brand */}
      <Box sx={{ height: 44, display: "flex", alignItems: "center", px: 1, mb: 3 }}>
        <img src={Logo} alt="EduConsult" style={{ height: 32, maxWidth: "100%", objectFit: "contain" }} />
      </Box>

      {/* Navigation */}
      <Box sx={{ flex: 1, overflowY: "auto", mx: -0.5, px: 0.5 }}>
        {visibleGroups.map((group) => (
          <Box key={group.key} sx={{ mb: 2.5 }}>
            {group.label && (
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", px: 1.5, mb: 0.75 }}
              >
                {group.label}
              </Typography>
            )}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.25 }}>
              {group.items.map((item) => (
                <NavItem
                  key={item.path}
                  item={item}
                  active={isPathActive(location.pathname, item.path)}
                  onClick={() => handleNavigation(item.path)}
                />
              ))}
            </Box>
          </Box>
        ))}
      </Box>

      {/* Current user */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 1, pt: 2 }}>
        <Avatar sx={{ width: 36, height: 36, bgcolor: tokens.blue, color: tokens.blueDeep }}>
          {getInitials(user?.firstName, user?.lastName)}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" fontWeight={500} noWrap>
            {fullName}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
            component="div"
            sx={{ textTransform: "capitalize" }}
          >
            {user?.role?.replace("_", " ")}
          </Typography>
        </Box>
        <Tooltip title="Log out">
          <IconButton onClick={logout} size="small" sx={{ color: tokens.ink }}>
            <Logout fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );

  const paperSx = {
    boxSizing: "border-box",
    width: drawerWidth,
    borderRadius: 0,
  };

  return (
    <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{ display: { xs: "block", md: "none" }, "& .MuiDrawer-paper": paperSx }}
      >
        {drawerContent}
      </Drawer>

      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          "& .MuiDrawer-paper": { ...paperSx, borderRight: "none" },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
};

export default Sidebar;
