import { useState, useEffect } from "react";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Chip,
  Divider,
  Collapse,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  IconButton,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import {
  TrendingUp,
  TrendingDown,
  People,
  Payment,
  AccountBalance,
  AssignmentTurnedIn,
  Pending,
  Cancel,
  LocationOn,
  ExpandMore,
  ExpandLess,
  NorthEast,
  SouthEast,
} from "@mui/icons-material";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import PageHeader from "../components/common/PageHeader";
import StatCard from "../components/common/StatCard";
import { dashboardService, branchService } from "../api/services";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../utils/formatters";
import { tokens } from "../theme";

// Confirmed / Pending (hatched) / Cancelled
const COLORS = [tokens.blueMid, "url(#hatch)", tokens.crimson];

const chartAxis = {
  axisLine: false,
  tickLine: false,
  tick: { fill: tokens.muted, fontSize: 12 },
};

const chartTooltip = {
  contentStyle: {
    borderRadius: 12,
    border: `1px solid ${tokens.line}`,
    boxShadow: "0 8px 24px rgba(21,21,21,0.08)",
  },
  cursor: { fill: "rgba(21,21,21,0.03)" },
};

// Diagonal stripes used for "pending" values, as in the reference design
const HatchPattern = () => (
  <defs>
    <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="8" height="8" fill="#E4E1E1" />
      <line x1="0" y1="0" x2="0" y2="8" stroke="#C9C5C5" strokeWidth="4" />
    </pattern>
  </defs>
);

const SectionTitle = ({ children }) => (
  <Typography sx={{ fontSize: "1.1rem", fontWeight: 600, letterSpacing: "-0.01em", mb: 1.5 }}>
    {children}
  </Typography>
);

const Pill = ({ children }) => (
  <Box
    sx={{
      display: "inline-flex",
      alignItems: "center",
      gap: 0.25,
      px: 1.25,
      py: 0.5,
      borderRadius: 999,
      bgcolor: tokens.blue,
      color: tokens.blueDeep,
      fontWeight: 600,
      fontSize: "0.9rem",
    }}
  >
    {children}
  </Box>
);

const BigAmount = ({ value }) => {
  const [whole, fraction] = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
    .format(value)
    .split(".");
  return (
    <Typography
      component="span"
      sx={{
        fontSize: { xs: "2.4rem", md: "3.2rem" },
        fontWeight: 700,
        letterSpacing: "-0.045em",
        lineHeight: 1,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {whole}
      <Box component="span" sx={{ color: "text.disabled" }}>
        .{fraction}
      </Box>
    </Typography>
  );
};

const DashboardPage = () => {
  const { user, isSuperAdmin, isStaff } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [expandedLoanSource, setExpandedLoanSource] = useState(null);
  const [monthlyTrend, setMonthlyTrend] = useState([]);
  const [admissionTrend, setAdmissionTrend] = useState([]);
  const [branches, setBranches] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [filters, setFilters] = useState({
    branchId: isStaff && user?.branches?.length > 0 ? user.branches[0]._id : "",
    startDate: null,
    endDate: null,
    year: new Date().getFullYear(),
    academicYear: "",
  });

  useEffect(() => {
    fetchBranches();
    fetchAcademicYears();
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [filters]);

  const fetchBranches = async () => {
    try {
      const response = await branchService.getActive();
      setBranches(response.data.data);
    } catch (error) {
      console.error("Failed to fetch branches:", error);
    }
  };

  const fetchAcademicYears = async () => {
    try {
      const response = await dashboardService.getAcademicYears();
      setAcademicYears(response.data.data);
    } catch (error) {
      console.error("Failed to fetch academic years:", error);
    }
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const params = {
        branchId: filters.branchId || undefined,
        startDate: filters.startDate?.toISOString(),
        endDate: filters.endDate?.toISOString(),
        year: filters.year,
        academicYear: filters.academicYear || undefined,
      };

      const [statsRes, monthlyRes, admissionRes] = await Promise.all([
        dashboardService.getStats(params),
        dashboardService.getMonthlyTrend(params),
        dashboardService.getAdmissionTrend(params),
      ]);

      setStats(statsRes.data.data);
      setMonthlyTrend(monthlyRes.data.data);
      setAdmissionTrend(admissionRes.data.data);
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const admissionPieData = stats
    ? [
        { name: "Confirmed", value: stats.admissions?.confirmed || 0 },
        { name: "Pending", value: stats.admissions?.pending || 0 },
        { name: "Cancelled", value: stats.admissions?.cancelled || 0 },
      ]
    : [];

  if (loading && !stats) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  const serviceTotal = stats?.serviceRevenue?.total || 0;
  const commissionTotal = stats?.consultantCommission?.total || 0;
  const projectedProfit = serviceTotal - commissionTotal;
  const projectedMargin = serviceTotal ? (projectedProfit / serviceTotal) * 100 : 0;
  const netProfit = stats?.financial?.businessProfit?.netProfit || 0;

  const cashItems = [
    { label: "Cash in hand", value: stats?.cashInHand || 0, icon: <Payment /> },
    { label: "Cash in bank", value: stats?.cashInBank || 0, icon: <AccountBalance /> },
  ];
  const closingBalance = cashItems.reduce((sum, c) => sum + c.value, 0);

  const pillInputs = {
    "& .MuiOutlinedInput-root": { borderRadius: 999, bgcolor: "background.paper" },
  };

  return (
    <Box>
      <PageHeader
        title="Dashboard"
        subtitle={`Welcome back, ${user?.firstName}!`}
      >
        {isStaff &&
          user?.branches?.length > 0 &&
          user.branches.map((b) => (
            <Chip
              key={b._id}
              icon={<LocationOn fontSize="small" />}
              label={b.name}
              variant="outlined"
              sx={{ height: 40, px: 0.5 }}
            />
          ))}
      </PageHeader>

      {/* Filters */}
      <Box
        sx={{
          display: "flex",
          gap: 1.5,
          flexWrap: "wrap",
          alignItems: "center",
          mb: 4,
          ...pillInputs,
        }}
      >
        {(isSuperAdmin || user?.branches?.length > 1) && (
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Branch</InputLabel>
            <Select
              value={filters.branchId}
              onChange={(e) =>
                setFilters({ ...filters, branchId: e.target.value })
              }
              label="Branch"
            >
              <MenuItem value="">All Branches</MenuItem>
              {branches.map((branch) => (
                <MenuItem key={branch._id} value={branch._id}>
                  {branch.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Academic Year</InputLabel>
          <Select
            value={filters.academicYear}
            onChange={(e) =>
              setFilters({ ...filters, academicYear: e.target.value })
            }
            label="Academic Year"
          >
            <MenuItem value="">All Years</MenuItem>
            {academicYears.map((year) => (
              <MenuItem key={year} value={year}>
                {year}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <DatePicker
          label="Start Date"
          value={filters.startDate}
          onChange={(date) => setFilters({ ...filters, startDate: date })}
          format="dd/MM/yyyy"
          slotProps={{ textField: { size: "small", sx: { width: 170 } } }}
        />
        <DatePicker
          label="End Date"
          value={filters.endDate}
          onChange={(date) => setFilters({ ...filters, endDate: date })}
          format="dd/MM/yyyy"
          slotProps={{ textField: { size: "small", sx: { width: 170 } } }}
        />
        {loading && <CircularProgress size={20} sx={{ ml: 1 }} />}
      </Box>

      {/* Financial Stats - hidden for staff */}
      {!isStaff && (
        <>
          {/* Projected gross profit hero */}
          <Grid container spacing={3} alignItems="stretch" sx={{ mb: 3 }}>
            <Grid item xs={12} lg={5}>
              <Typography sx={{ fontSize: "1.25rem", fontWeight: 600, mb: 1 }}>
                Projected gross profit
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1.5 }}>
                <BigAmount value={projectedProfit} />
                <Pill>
                  {projectedMargin >= 0 ? (
                    <NorthEast sx={{ fontSize: 14 }} />
                  ) : (
                    <SouthEast sx={{ fontSize: 14 }} />
                  )}
                  {Math.abs(projectedMargin).toFixed(1)}%
                </Pill>
                <Pill>{formatCurrency(commissionTotal)}</Pill>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                Service revenue {formatCurrency(serviceTotal)} − commission{" "}
                {formatCurrency(commissionTotal)}
              </Typography>
            </Grid>
            <Grid item xs={12} lg={7}>
              <Grid container spacing={2} sx={{ height: "100%" }}>
            <Grid item xs={12} sm={4}>
              <StatCard
                title="Service revenue"
                value={formatCurrency(serviceTotal)}
                subtitle={`${formatCurrency(stats?.serviceRevenue?.received || 0)} received`}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <StatCard
                title="Total commission"
                value={formatCurrency(commissionTotal)}
                subtitle={`${formatCurrency(stats?.consultantCommission?.paid || 0)} paid`}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <StatCard
                variant={netProfit >= 0 ? "dark" : "accent"}
                title="Net profit (actual)"
                value={formatCurrency(netProfit)}
                icon={<AccountBalance />}
              />
            </Grid>
              </Grid>
            </Grid>
          </Grid>

          {/* Cash position strip */}
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", mb: 5 }}>
            {cashItems.map((c) => (
              <Box
                key={c.label}
                sx={{
                  flex: "1 1 260px",
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  pl: 0.75,
                  pr: 2.5,
                  py: 0.75,
                  borderRadius: 999,
                  bgcolor: "background.paper",
                  border: "1px solid",
                  borderColor: "divider",
                }}
              >
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    bgcolor: tokens.blue,
                    color: tokens.blueDeep,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    "& svg": { fontSize: 18 },
                  }}
                >
                  {c.icon}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="caption" color="text.secondary" display="block" lineHeight={1.2}>
                    {c.label}
                  </Typography>
                  <Typography fontWeight={600} sx={{ fontVariantNumeric: "tabular-nums" }}>
                    {formatCurrency(c.value)}
                  </Typography>
                </Box>
                <Typography color="text.secondary" sx={{ ml: "auto" }}>
                  {closingBalance
                    ? `${((c.value / closingBalance) * 100).toFixed(2)}%`
                    : "—"}
                </Typography>
              </Box>
            ))}
            <Box
              sx={{
                flex: "1 1 260px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1.5,
                px: 2.5,
                py: 1.25,
                borderRadius: 999,
                bgcolor: tokens.blue,
                color: tokens.blueDeep,
              }}
            >
              <Typography variant="body2" sx={{ color: "rgba(29,78,137,0.75)" }}>
                Total closing balance
              </Typography>
              <Typography fontWeight={700} sx={{ fontVariantNumeric: "tabular-nums" }}>
                {formatCurrency(closingBalance)}
              </Typography>
            </Box>
          </Box>

          {/* Business Profit */}
          <SectionTitle>Business profit (actual)</SectionTitle>
          <Grid container spacing={3} sx={{ mb: 3 }}>
            {/* Row 1: Service Revenue → Gross Profit */}
            <Grid item xs={12} sm={4}>
              <StatCard
                title="Service Revenue"
                value={formatCurrency(
                  stats?.financial?.businessProfit?.serviceRevenue || 0
                )}
                icon={<TrendingUp />}
                color="success"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <StatCard
                title="Consultant Commission"
                value={formatCurrency(
                  stats?.financial?.businessProfit?.consultantCommission || 0
                )}
                icon={<TrendingDown />}
                color="warning"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <StatCard
                title="Actual Gross Profit"
                value={formatCurrency(
                  stats?.financial?.businessProfit?.grossProfit || 0
                )}
                icon={<AccountBalance />}
                color={
                  (stats?.financial?.businessProfit?.grossProfit || 0) >= 0
                    ? "info"
                    : "error"
                }
              />
            </Grid>

            <Grid item xs={12}>
              <Divider>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ textTransform: "uppercase", letterSpacing: 1 }}
                >
                  Gross Profit – Operating Expenses = Net Profit
                </Typography>
              </Divider>
            </Grid>

            {/* Row 2: Gross Profit → Net Profit */}
            <Grid item xs={12} sm={4}>
              <StatCard
                title="Actual Gross Profit"
                value={formatCurrency(
                  stats?.financial?.businessProfit?.grossProfit || 0
                )}
                icon={<TrendingUp />}
                color="info"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <StatCard
                title="Operating Expenses"
                value={formatCurrency(
                  stats?.financial?.businessProfit?.operatingExpenses || 0
                )}
                icon={<TrendingDown />}
                color="error"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <StatCard
                title="Net Profit"
                value={formatCurrency(
                  stats?.financial?.businessProfit?.netProfit || 0
                )}
                icon={<AccountBalance />}
                variant={netProfit >= 0 ? "dark" : "accent"}
              />
            </Grid>
          </Grid>

          {/* Fee Management */}
          <SectionTitle>Fee management</SectionTitle>
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={4}>
              <StatCard
                title="Fee Collected from Students"
                value={formatCurrency(
                  stats?.financial?.feeManagement?.feeIncome || 0
                )}
                icon={<TrendingUp />}
                color="info"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <StatCard
                title="Fee Paid to College"
                value={formatCurrency(
                  stats?.financial?.feeManagement?.feePaidToCollege || 0
                )}
                icon={<TrendingDown />}
                color="warning"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <StatCard
                title="Balance Payable to College"
                value={formatCurrency(
                  stats?.financial?.feeManagement?.balancePayableToCollege || 0
                )}
                icon={<AccountBalance />}
                color={
                  (stats?.financial?.feeManagement?.balancePayableToCollege ||
                    0) <= 0
                    ? "success"
                    : "error"
                }
              />
            </Grid>
          </Grid>

          {/* Service Revenue & Consultant Commission */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6}>
              <Card>
                <CardContent>
                  <Typography fontWeight={600} sx={{ mb: 1.5 }}>
                    Service revenue
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 0.5,
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Total
                    </Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {formatCurrency(stats?.serviceRevenue?.total || 0)}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 0.5,
                    }}
                  >
                    <Typography variant="body2" color="success.main">
                      Received
                    </Typography>
                    <Typography
                      variant="body2"
                      fontWeight="bold"
                      color="success.main"
                    >
                      {formatCurrency(stats?.serviceRevenue?.received || 0)}
                    </Typography>
                  </Box>
                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography variant="body2" color="error.main">
                      Pending
                    </Typography>
                    <Typography
                      variant="body2"
                      fontWeight="bold"
                      color="error.main"
                    >
                      {formatCurrency(stats?.serviceRevenue?.pending || 0)}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Card>
                <CardContent>
                  <Typography fontWeight={600} sx={{ mb: 1.5 }}>
                    Consultant commission
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 0.5,
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Total
                    </Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {formatCurrency(stats?.consultantCommission?.total || 0)}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 0.5,
                    }}
                  >
                    <Typography variant="body2" color="success.main">
                      Paid to Consultants
                    </Typography>
                    <Typography
                      variant="body2"
                      fontWeight="bold"
                      color="success.main"
                    >
                      {formatCurrency(stats?.consultantCommission?.paid || 0)}
                    </Typography>
                  </Box>
                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography variant="body2" color="error.main">
                      Consultant Payable
                    </Typography>
                    <Typography
                      variant="body2"
                      fontWeight="bold"
                      color="error.main"
                    >
                      {formatCurrency(
                        stats?.consultantCommission?.payable || 0
                      )}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Loans & Capital */}
          <SectionTitle>Loans & capital</SectionTitle>
          <Grid container spacing={3} sx={{ mb: 2 }}>
            <Grid item xs={12} sm={4}>
              <Card sx={{ border: "1px solid", borderColor: "warning.200" }}>
                <CardContent>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Total Loans Taken
                  </Typography>
                  <Typography
                    variant="h5"
                    fontWeight="bold"
                    color="warning.main"
                  >
                    {formatCurrency(stats?.loans?.totalTaken || 0)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card sx={{ border: "1px solid", borderColor: "success.200" }}>
                <CardContent>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Total Repaid
                  </Typography>
                  <Typography
                    variant="h5"
                    fontWeight="bold"
                    color="success.main"
                  >
                    {formatCurrency(stats?.loans?.totalRepaid || 0)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card
                sx={{
                  border: "1px solid",
                  borderColor:
                    (stats?.loans?.outstanding || 0) > 0
                      ? "error.200"
                      : "success.200",
                }}
              >
                <CardContent>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Outstanding Balance
                  </Typography>
                  <Typography
                    variant="h5"
                    fontWeight="bold"
                    color={
                      (stats?.loans?.outstanding || 0) > 0
                        ? "error.main"
                        : "success.main"
                    }
                  >
                    {formatCurrency(stats?.loans?.outstanding || 0)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Loan source breakdown */}
          {stats?.loans?.sources?.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardContent sx={{ pb: "12px !important" }}>
                <Typography
                  variant="subtitle2"
                  fontWeight="bold"
                  sx={{ mb: 1.5 }}
                >
                  Loan / Capital Breakdown
                </Typography>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: "grey.50" }}>
                      <TableCell sx={{ fontWeight: 600 }}>Source</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        Taken
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        Repaid
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        Outstanding
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600 }}>
                        Details
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {stats.loans.sources.map((source) => (
                      <>
                        <TableRow
                          key={source.label}
                          sx={{
                            cursor:
                              source.entries?.length > 0
                                ? "pointer"
                                : "default",
                            "&:hover": { bgcolor: "grey.50" },
                          }}
                          onClick={() =>
                            source.entries?.length > 0 &&
                            setExpandedLoanSource(
                              expandedLoanSource === source.label
                                ? null
                                : source.label
                            )
                          }
                        >
                          <TableCell>
                            <Typography variant="body2" fontWeight={500}>
                              {source.label}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" color="warning.main">
                              {formatCurrency(source.taken)}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" color="success.main">
                              {formatCurrency(source.repaid)}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Typography
                              variant="body2"
                              color={
                                source.outstanding > 0
                                  ? "error.main"
                                  : "success.main"
                              }
                              fontWeight={600}
                            >
                              {formatCurrency(source.outstanding)}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">
                            {source.entries?.length > 0 && (
                              <IconButton size="small">
                                {expandedLoanSource === source.label ? (
                                  <ExpandLess fontSize="small" />
                                ) : (
                                  <ExpandMore fontSize="small" />
                                )}
                              </IconButton>
                            )}
                          </TableCell>
                        </TableRow>
                        {expandedLoanSource === source.label && (
                          <TableRow key={`${source.label}-detail`}>
                            <TableCell colSpan={5} sx={{ p: 0 }}>
                              <Collapse
                                in={expandedLoanSource === source.label}
                              >
                                <Box sx={{ bgcolor: "grey.50", px: 3, py: 1 }}>
                                  <Table size="small">
                                    <TableHead>
                                      <TableRow>
                                        <TableCell
                                          sx={{
                                            color: "text.secondary",
                                            fontSize: "0.75rem",
                                          }}
                                        >
                                          Date
                                        </TableCell>
                                        <TableCell
                                          sx={{
                                            color: "text.secondary",
                                            fontSize: "0.75rem",
                                          }}
                                        >
                                          Description
                                        </TableCell>
                                        <TableCell
                                          sx={{
                                            color: "text.secondary",
                                            fontSize: "0.75rem",
                                          }}
                                        >
                                          Account
                                        </TableCell>
                                        <TableCell
                                          align="right"
                                          sx={{
                                            color: "text.secondary",
                                            fontSize: "0.75rem",
                                          }}
                                        >
                                          Amount
                                        </TableCell>
                                        <TableCell
                                          sx={{
                                            color: "text.secondary",
                                            fontSize: "0.75rem",
                                          }}
                                        >
                                          Type
                                        </TableCell>
                                      </TableRow>
                                    </TableHead>
                                    <TableBody>
                                      {source.entries.map((entry) => (
                                        <TableRow key={entry._id}>
                                          <TableCell
                                            sx={{ fontSize: "0.8rem" }}
                                          >
                                            {new Date(
                                              entry.date
                                            ).toLocaleDateString("en-IN")}
                                          </TableCell>
                                          <TableCell
                                            sx={{ fontSize: "0.8rem" }}
                                          >
                                            {entry.description ||
                                              entry.paidTo ||
                                              "—"}
                                          </TableCell>
                                          <TableCell
                                            sx={{ fontSize: "0.8rem" }}
                                          >
                                            {entry.account}
                                          </TableCell>
                                          <TableCell
                                            align="right"
                                            sx={{ fontSize: "0.8rem" }}
                                          >
                                            {formatCurrency(entry.amount)}
                                          </TableCell>
                                          <TableCell>
                                            <Chip
                                              label={
                                                entry.type === "taken"
                                                  ? "Taken"
                                                  : "Repaid"
                                              }
                                              size="small"
                                              color={
                                                entry.type === "taken"
                                                  ? "warning"
                                                  : "success"
                                              }
                                              sx={{ fontSize: "0.7rem" }}
                                            />
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                </Box>
                              </Collapse>
                            </TableCell>
                          </TableRow>
                        )}
                      </>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Profit Share — admin only */}
      {user?.role === "admin" &&
        stats?.profitShare &&
        stats.profitShare.percentage > 0 && (
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
                My Profit Share
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card sx={{ border: "1px solid", borderColor: "success.300" }}>
                <CardContent>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Total Earned ({stats.profitShare.percentage}%)
                  </Typography>
                  <Typography
                    variant="h5"
                    fontWeight="bold"
                    color="success.main"
                  >
                    {formatCurrency(stats.profitShare.earned)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card sx={{ border: "1px solid", borderColor: "primary.200" }}>
                <CardContent>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Total Paid
                  </Typography>
                  <Typography
                    variant="h5"
                    fontWeight="bold"
                    color="primary.main"
                  >
                    {formatCurrency(stats.profitShare.totalPaid)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card
                sx={{
                  border: "1px solid",
                  borderColor:
                    stats.profitShare.due > 0 ? "error.300" : "grey.300",
                }}
              >
                <CardContent>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Pending
                  </Typography>
                  <Typography
                    variant="h5"
                    fontWeight="bold"
                    color={
                      stats.profitShare.due > 0 ? "error.main" : "text.primary"
                    }
                  >
                    {formatCurrency(stats.profitShare.due)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

      {/* College Bonus — super admin only */}
      {isSuperAdmin && stats?.bonus && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={4}>
            <Card sx={{ border: "1px solid", borderColor: "secondary.200" }}>
              <CardContent>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Total College Bonus
                </Typography>
                <Typography
                  variant="h5"
                  fontWeight="bold"
                  color="secondary.main"
                >
                  {formatCurrency(stats.bonus.total || 0)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {stats.bonus.count} admission
                  {stats.bonus.count !== 1 ? "s" : ""}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Admission Stats */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Admissions"
            value={stats?.admissions?.total || 0}
            icon={<People />}
            variant="accent"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Confirmed"
            value={stats?.admissions?.confirmed || 0}
            icon={<AssignmentTurnedIn />}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Pending"
            value={stats?.admissions?.pending || 0}
            icon={<Pending />}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Cancelled"
            value={stats?.admissions?.cancelled || 0}
            icon={<Cancel />}
            color="error"
          />
        </Grid>
      </Grid>

      {/* Pending Payments */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={4}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Student Payments Pending
              </Typography>
              <Typography variant="h5" fontWeight="bold">
                {formatCurrency(stats?.pending?.studentPayments?.amount || 0)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {stats?.pending?.studentPayments?.count || 0} students
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        {!isStaff && stats?.pending?.serviceCharge && (
          <Grid item xs={12} sm={6} md={4}>
            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Service Charge Pending
                </Typography>
                <Typography variant="h5" fontWeight="bold">
                  {formatCurrency(stats?.pending?.serviceCharge?.amount || 0)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {stats?.pending?.serviceCharge?.count || 0} admissions
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )}
        {!isStaff && (
          <Grid item xs={12} sm={6} md={4}>
            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Agent Payments Pending
                </Typography>
                <Typography variant="h5" fontWeight="bold">
                  {formatCurrency(stats?.pending?.agentPayments?.amount || 0)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {stats?.pending?.agentPayments?.count || 0} admissions
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        {/* Monthly Income vs Expense - hidden for staff */}
        {!isStaff && (
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Monthly Income vs Expense
                </Typography>
                <Box sx={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlyTrend}>
                      <CartesianGrid vertical={false} stroke={tokens.line} />
                      <XAxis dataKey="monthName" {...chartAxis} />
                      <YAxis {...chartAxis} width={70} />
                      <Tooltip
                        formatter={(value) => formatCurrency(value)}
                        {...chartTooltip}
                      />
                      <Legend iconType="circle" iconSize={8} />
                      <Line
                        type="monotone"
                        dataKey="income"
                        name="Income"
                        stroke={tokens.crimson}
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{ r: 5 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="expense"
                        name="Expense"
                        stroke={tokens.blueMid}
                        strokeWidth={2}
                        strokeDasharray="5 4"
                        dot={false}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Admission Status Pie */}
        <Grid item xs={12} md={isStaff ? 12 : 6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Admission Status
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <HatchPattern />
                    <Pie
                      data={admissionPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={64}
                      outerRadius={100}
                      paddingAngle={4}
                      cornerRadius={8}
                      stroke="none"
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {admissionPieData.map((_entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip {...chartTooltip} />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Admission Trend */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Monthly Admissions
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={admissionTrend} barGap={4}>
                    <HatchPattern />
                    <CartesianGrid vertical={false} stroke={tokens.line} />
                    <XAxis dataKey="monthName" {...chartAxis} />
                    <YAxis {...chartAxis} allowDecimals={false} />
                    <Tooltip {...chartTooltip} />
                    <Legend iconType="circle" iconSize={8} />
                    <Bar dataKey="confirmed" name="Confirmed" fill={COLORS[0]} radius={[8, 8, 0, 0]} maxBarSize={22} />
                    <Bar dataKey="pending" name="Pending" fill={COLORS[1]} radius={[8, 8, 0, 0]} maxBarSize={22} />
                    <Bar dataKey="cancelled" name="Cancelled" fill={COLORS[2]} radius={[8, 8, 0, 0]} maxBarSize={22} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardPage;
