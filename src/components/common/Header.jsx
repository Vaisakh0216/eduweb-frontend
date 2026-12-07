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
  Divider,
  ListItemIcon,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Search as SearchIcon,
  PersonOutline,
  Logout,
} from "@mui/icons-material";
import { useAuth } from "../../context/AuthContext";
import { tokens } from "../../theme";
import { useNavGroups } from "./navConfig";

const Header = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navGroups = useNavGroups();
  const [anchorEl, setAnchorEl] = useState(null);
  const [query, setQuery] = useState("");

  const pages = navGroups.flatMap((g) =>
    g.items.map((item) => ({ ...item, group: g.label || "Main" }))
  );

  const handleMenuClose = () => setAnchorEl(null);

  return (
    <Box
      component="header"
      sx={{
        display: "flex",
        alignItems: "center",
        gap: { xs: 1, md: 3 },
        px: { xs: 2, sm: 3, md: 4 },
        py: 2.5,
        bgcolor: tokens.band,
      }}
    >
      <IconButton onClick={onMenuClick} sx={{ display: { md: "none" } }}>
        <MenuIcon />
      </IconButton>

      {/* Jump to any page */}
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
        sx={{ flex: 1, maxWidth: 480 }}
        renderInput={(params) => (
          <Box
            ref={params.InputProps.ref}
            sx={{ display: "flex", alignItems: "center", gap: 1.5, height: 44 }}
          >
            <SearchIcon sx={{ color: tokens.ink }} />
            <InputBase
              inputProps={params.inputProps}
              placeholder="Search pages..."
              sx={{
                flex: 1,
                fontSize: "1rem",
                "& input::placeholder": { color: tokens.muted, opacity: 1 },
              }}
            />
          </Box>
        )}
      />

      <Box sx={{ flexGrow: 1 }} />

      <ButtonBase
        onClick={(e) => setAnchorEl(e.currentTarget)}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 1.5,
          py: 1,
          borderRadius: `${tokens.radius.control}px`,
          fontSize: "1rem",
          color: tokens.ink,
          "&:hover": { bgcolor: "rgba(20,20,20,0.05)" },
        }}
      >
        <PersonOutline sx={{ fontSize: 22 }} />
        <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
          {user?.firstName || "Me"}
        </Box>
      </ButtonBase>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        onClick={handleMenuClose}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        PaperProps={{ sx: { width: 240, mt: 1 } }}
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
        <MenuItem onClick={logout}>
          <ListItemIcon>
            <Logout fontSize="small" />
          </ListItemIcon>
          Log out
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default Header;
