import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Box,
  ButtonBase,
  Collapse,
  Drawer,
  IconButton,
  Tooltip,
  Typography,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { KeyboardArrowDown, Logout } from "@mui/icons-material";
import { useAuth } from "../../context/AuthContext";
import { tokens } from "../../theme";
import { useNavGroups, isPathActive } from "./navConfig";
import Logo from "../../assets/Logo.png";

const RAIL_WIDTH = 88;

const RailButton = ({ active, title, onClick, children }) => (
  <Tooltip title={title} placement="right">
    <ButtonBase
      onClick={onClick}
      sx={{
        width: 52,
        height: 52,
        borderRadius: "50%",
        bgcolor: active ? "primary.main" : "background.paper",
        color: active ? "#fff" : "text.primary",
        boxShadow: active
          ? "0 6px 16px rgba(209,59,83,0.35)"
          : "0 1px 2px rgba(21,21,21,0.06)",
        transition: "all .2s",
        "&:hover": { bgcolor: active ? "primary.dark" : "#fff", transform: "translateY(-1px)" },
        "& svg": { fontSize: 22 },
      }}
    >
      {children}
    </ButtonBase>
  </Tooltip>
);

const Sidebar = ({ drawerWidth, mobileOpen, onDrawerToggle }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const visibleGroups = useNavGroups();

  // Determine which group contains the active route
  const activeGroupKey = visibleGroups.find((g) =>
    g.items.some((item) => isPathActive(location.pathname, item.path))
  )?.key;

  const [openGroups, setOpenGroups] = useState(() =>
    Object.fromEntries(visibleGroups.map((g) => [g.key, true]))
  );

  // Make sure the group containing the active route is expanded
  useEffect(() => {
    if (activeGroupKey) {
      setOpenGroups((prev) => ({ ...prev, [activeGroupKey]: true }));
    }
  }, [activeGroupKey]);

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleNavigation = (path) => {
    navigate(path);
    if (isMobile) onDrawerToggle();
  };

  const rail = (
    <Box
      sx={{
        width: RAIL_WIDTH,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        py: 3,
        gap: 2,
      }}
    >
      <Box
        sx={{
          width: 52,
          height: 52,
          borderRadius: "50%",
          bgcolor: "secondary.main",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 800,
          fontSize: 22,
          mb: 2,
        }}
      >
        E
      </Box>

      {visibleGroups.map((group) => (
        <RailButton
          key={group.key}
          title={group.label}
          active={group.key === activeGroupKey}
          onClick={() => handleNavigation(group.items[0].path)}
        >
          {group.icon}
        </RailButton>
      ))}

      <Box sx={{ flex: 1 }} />
      <Tooltip title="Logout" placement="right">
        <IconButton
          onClick={logout}
          sx={{ width: 44, height: 44, bgcolor: "background.paper", color: "text.secondary" }}
        >
          <Logout fontSize="small" />
        </IconButton>
      </Tooltip>
    </Box>
  );

  const panel = (
    <Box
      sx={{
        flex: 1,
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        py: 3,
        pr: 2,
        pl: 1,
      }}
    >
      {/* Workspace */}
      <Box sx={{ height: 52, display: "flex", alignItems: "center", mb: 2, px: 1 }}>
        <img src={Logo} alt="EduConsult" style={{ height: 34, maxWidth: "100%", objectFit: "contain" }} />
      </Box>

      {/* Navigation tree */}
      <Box sx={{ flex: 1, overflowY: "auto", px: 1 }}>
        {visibleGroups.map((group) => {
          const isOpen = !!openGroups[group.key];
          return (
            <Box key={group.key} sx={{ mb: 1 }}>
              <ButtonBase
                onClick={() => toggleGroup(group.key)}
                sx={{
                  width: "100%",
                  justifyContent: "space-between",
                  py: 1,
                  borderRadius: 2,
                  fontWeight: 600,
                  fontSize: "0.95rem",
                  color: "text.primary",
                }}
              >
                {group.label}
                <KeyboardArrowDown
                  sx={{
                    fontSize: 18,
                    color: "text.secondary",
                    transform: isOpen ? "rotate(180deg)" : "none",
                    transition: "transform .2s",
                  }}
                />
              </ButtonBase>

              <Collapse in={isOpen} timeout="auto">
                <Box sx={{ ml: 0.5, pl: 2, borderLeft: `1.5px solid ${tokens.line}` }}>
                  {group.items.map((item) => {
                    const isActive = isPathActive(location.pathname, item.path);
                    return (
                      <ButtonBase
                        key={item.path}
                        onClick={() => handleNavigation(item.path)}
                        sx={{
                          position: "relative",
                          width: "100%",
                          justifyContent: "flex-start",
                          py: 0.85,
                          fontSize: "0.92rem",
                          fontWeight: isActive ? 600 : 500,
                          color: isActive ? "primary.main" : "#3A3738",
                          borderRadius: 2,
                          transition: "color .15s",
                          "&:hover": { color: isActive ? "primary.main" : "text.primary" },
                          // marker on the tree line for the active item
                          "&::before": isActive
                            ? {
                                content: '""',
                                position: "absolute",
                                left: -18,
                                top: "50%",
                                width: 3,
                                height: 18,
                                mt: "-9px",
                                borderRadius: 2,
                                bgcolor: "primary.main",
                              }
                            : {},
                        }}
                      >
                        {item.text}
                      </ButtonBase>
                    );
                  })}
                </Box>
              </Collapse>
            </Box>
          );
        })}
      </Box>

      {/* User info */}
      <Box sx={{ px: 1, pt: 2 }}>
        <Typography variant="body2" fontWeight={600} noWrap>
          {user?.fullName || `${user?.firstName} ${user?.lastName}`}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ textTransform: "capitalize" }}>
          {user?.role?.replace("_", " ")}
        </Typography>
      </Box>
    </Box>
  );

  const drawerContent = (
    <Box sx={{ height: "100%", display: "flex", bgcolor: tokens.canvas }}>
      {rail}
      {panel}
    </Box>
  );

  return (
    <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth, borderRadius: 0 },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth, borderRadius: 0 },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
};

export default Sidebar;
