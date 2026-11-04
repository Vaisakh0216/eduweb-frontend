import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Autocomplete,
  Box,
  ButtonBase,
  IconButton,
  InputBase,
  Typography,
  Menu,
  MenuItem,
  Avatar,
  Divider,
  ListItemIcon,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Search as SearchIcon,
  AccountCircle,
  Logout,
  Settings,
  KeyboardArrowDown,
} from "@mui/icons-material";
import { useAuth } from "../../context/AuthContext";
import { getInitials } from "../../utils/formatters";
import { useNavGroups } from "./navConfig";

const Header = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navGroups = useNavGroups();
  const [anchorEl, setAnchorEl] = useState(null);
  const [query, setQuery] = useState("");

  const pages = navGroups.flatMap((g) =>
    g.items.map((item) => ({ ...item, group: g.label }))
  );

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
  };

  return (
    <Box
      component="header"
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        px: { xs: 2, md: 0 },
        pr: { md: 4 },
        py: 3,
      }}
    >
      <IconButton
        onClick={onMenuClick}
        sx={{ display: { md: "none" }, bgcolor: "background.paper" }}
      >
        <MenuIcon />
      </IconButton>

      {/* Quick page search */}
      <Autocomplete
        options={pages}
        groupBy={(o) => o.group}
        getOptionLabel={(o) => o.text}
        inputValue={query}
        onInputChange={(_e, v) => setQuery(v)}
        value={null}
        onChange={(_e, option) => {
          if (option) {
            navigate(option.path);
            setQuery("");
          }
        }}
        blurOnSelect
        sx={{ flex: 1, maxWidth: 520 }}
        renderInput={(params) => (
          <Box
            ref={params.InputProps.ref}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              height: 52,
              px: 2.5,
              borderRadius: 999,
              bgcolor: "background.paper",
              boxShadow: "0 1px 2px rgba(21,21,21,0.04)",
            }}
          >
            <SearchIcon sx={{ color: "text.secondary" }} />
            <InputBase
              inputProps={params.inputProps}
              placeholder={'Try searching "admissions"'}
              sx={{ flex: 1, fontSize: "0.95rem" }}
            />
          </Box>
        )}
      />

      <Box sx={{ flexGrow: 1 }} />

      {/* User pill */}
      <ButtonBase
        onClick={handleMenuOpen}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          pl: 0.75,
          pr: { xs: 0.75, sm: 1.5 },
          py: 0.75,
          borderRadius: 999,
          bgcolor: "background.paper",
          boxShadow: "0 1px 2px rgba(21,21,21,0.04)",
        }}
      >
        <Avatar sx={{ bgcolor: "secondary.main", width: 36, height: 36 }}>
          {getInitials(user?.firstName, user?.lastName)}
        </Avatar>
        <Box sx={{ textAlign: "left", display: { xs: "none", sm: "block" } }}>
          <Typography variant="body2" fontWeight={600} lineHeight={1.2}>
            {user?.firstName} {user?.lastName?.[0] ? `${user.lastName[0]}.` : ""}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ textTransform: "capitalize" }}
          >
            {user?.role?.replace("_", " ")}
          </Typography>
        </Box>
        <KeyboardArrowDown
          sx={{ fontSize: 18, color: "text.secondary", display: { xs: "none", sm: "block" } }}
        />
      </ButtonBase>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        onClick={handleMenuClose}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        PaperProps={{
          sx: { width: 220, mt: 1 },
        }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="body2" fontWeight={600}>
            {user?.firstName} {user?.lastName}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {user?.email}
          </Typography>
        </Box>
        <Divider />
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <AccountCircle fontSize="small" />
          </ListItemIcon>
          Profile
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <Settings fontSize="small" />
          </ListItemIcon>
          Settings
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout} sx={{ color: "primary.main" }}>
          <ListItemIcon>
            <Logout fontSize="small" sx={{ color: "primary.main" }} />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default Header;
