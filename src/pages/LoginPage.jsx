import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  TrendingUp,
  People,
  AccountBalance,
} from "@mui/icons-material";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useAuth } from "../context/AuthContext";
import { tokens } from "../theme";

const schema = yup.object({
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup.string().required("Password is required"),
});

const features = [
  { icon: <People sx={{ fontSize: 16 }} />, text: "Manage student admissions end-to-end" },
  { icon: <AccountBalance sx={{ fontSize: 16 }} />, text: "Track payments, cashbook & petty cash" },
  { icon: <TrendingUp sx={{ fontSize: 16 }} />, text: "Real-time reports across branches" },
];

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || "/dashboard";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  if (isAuthenticated) {
    navigate(from, { replace: true });
    return null;
  }

  const onSubmit = async (data) => {
    setError("");
    setLoading(true);
    try {
      await login(data.email, data.password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fieldLabel = {
    display: "block",
    mb: 0.75,
    fontWeight: 500,
    color: "text.secondary",
  };
  const pillField = {
    "& .MuiOutlinedInput-root": { borderRadius: 999, height: 52, px: 1, bgcolor: "#fff" },
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", bgcolor: tokens.canvas, p: { xs: 0, md: 2 } }}>
      {/* ── Left panel ── */}
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flex: 1,
          flexDirection: "column",
          justifyContent: "space-between",
          p: 6,
          bgcolor: "secondary.main",
          borderRadius: `${tokens.radius.panel}px`,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* decorative rings */}
        <Box sx={{ position: "absolute", top: -140, right: -140, width: 420, height: 420, borderRadius: "50%", border: "70px solid", borderColor: "primary.main", opacity: 0.9 }} />
        <Box sx={{ position: "absolute", bottom: -160, left: -100, width: 380, height: 380, borderRadius: "50%", background: "rgba(255,255,255,0.04)" }} />

        <Box sx={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box sx={{ width: 48, height: 48, borderRadius: "50%", bgcolor: "#fff", color: "secondary.main", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 22 }}>
            E
          </Box>
          <Typography variant="h6" fontWeight={600} color="#fff">
            EduConsult ERP
          </Typography>
        </Box>

        <Box sx={{ position: "relative", zIndex: 1 }}>
          <Typography sx={{ fontSize: "3rem", fontWeight: 700, color: "#fff", lineHeight: 1.05, letterSpacing: "-0.04em", mb: 2 }}>
            Your complete
            <br />
            <Box component="span" sx={{ color: "rgba(255,255,255,0.45)" }}>education CRM</Box>
          </Typography>
          <Typography variant="body1" sx={{ color: "rgba(255,255,255,0.65)", mb: 5, maxWidth: 380 }}>
            Streamline admissions, finances, and branch operations — all in one place.
          </Typography>

          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25 }}>
            {features.map((f, i) => (
              <Box
                key={i}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  pl: 0.75,
                  pr: 2,
                  py: 0.75,
                  borderRadius: 999,
                  bgcolor: "rgba(255,255,255,0.08)",
                  color: "#fff",
                }}
              >
                <Box sx={{ width: 30, height: 30, borderRadius: "50%", bgcolor: "#fff", color: "secondary.main", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {f.icon}
                </Box>
                <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.85)" }}>{f.text}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* ── Right panel ── */}
      <Box
        sx={{
          flex: { xs: 1, md: "0 0 520px" },
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          px: { xs: 3, sm: 6 },
          py: 6,
        }}
      >
        {/* Mobile logo */}
        <Box sx={{ display: { xs: "flex", md: "none" }, alignItems: "center", gap: 1.5, mb: 5 }}>
          <Box sx={{ width: 44, height: 44, borderRadius: "50%", bgcolor: "secondary.main", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 20 }}>
            E
          </Box>
          <Typography variant="h6" fontWeight={600}>EduConsult ERP</Typography>
        </Box>

        <Box sx={{ width: "100%", maxWidth: 380 }}>
          <Typography sx={{ fontSize: "2.4rem", fontWeight: 600, letterSpacing: "-0.035em", color: "text.secondary", lineHeight: 1.1, mb: 1 }}>
            Welcome back
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            Sign in to continue to your dashboard
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <Typography variant="body2" component="label" htmlFor="login-email" sx={fieldLabel}>
              Email address
            </Typography>
            <TextField
              id="login-email"
              fullWidth
              placeholder="you@example.com"
              type="email"
              {...register("email")}
              error={!!errors.email}
              helperText={errors.email?.message}
              sx={{ mb: 2.5, ...pillField }}
            />

            <Typography variant="body2" component="label" htmlFor="login-password" sx={fieldLabel}>
              Password
            </Typography>
            <TextField
              id="login-password"
              fullWidth
              placeholder="••••••••"
              type={showPassword ? "text" : "password"}
              {...register("password")}
              error={!!errors.password}
              helperText={errors.password?.message}
              sx={{ mb: 4, ...pillField }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      size="small"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button
              fullWidth
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                height: 52,
                fontWeight: 600,
                fontSize: "1rem",
                boxShadow: "0 10px 24px rgba(209,59,83,0.35)",
                "&:hover": { boxShadow: "0 12px 28px rgba(209,59,83,0.45)" },
              }}
            >
              {loading ? (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <CircularProgress size={18} color="inherit" />
                  Signing in...
                </Box>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>
        </Box>

        <Typography variant="caption" color="text.secondary" sx={{ mt: "auto", pt: 6 }}>
          © {new Date().getFullYear()} EduConsult ERP. All rights reserved.
        </Typography>
      </Box>
    </Box>
  );
};

export default LoginPage;
