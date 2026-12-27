import { useState, useEffect, useCallback } from 'react';
import { Navigate, Link as RouterLink } from 'react-router-dom';
import {
  Box, Card, CardContent, Grid, Typography, Button, Chip, Tabs, Tab, Link, Alert,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, FormControl, InputLabel,
  Select, MenuItem, Divider, Table, TableBody, TableCell, TableHead, TableRow, Tooltip, IconButton,
} from '@mui/material';
import {
  Sync as SyncIcon, CallSplit as DistributeIcon, SendOutlined as TransferIcon,
  Undo as UndoIcon, Replay as ReviveIcon, EditOutlined as EditIcon, TrendingUp, Business, Savings, HourglassEmpty, AccountBalance, TaskAlt,
} from '@mui/icons-material';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import StatCard from '../components/common/StatCard';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { gocService, branchService } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import { PAYMENT_MODES, GOC_STATUS } from '../utils/constants';

const today = () => new Date().toISOString().split('T')[0];
const toDateInput = (d) => (d ? new Date(d).toISOString().split('T')[0] : today());

// Prefill the transfer form: current details when editing, sensible defaults otherwise
const transferFormFor = (row, mode) => (mode === 'edit' && row.transfer
  ? {
    transactionRef: row.transfer.transactionRef || '',
    transferDate: toDateInput(row.transfer.transferDate),
    paymentMode: row.transfer.paymentMode || 'BankTransfer',
    notes: row.transfer.notes || '',
  }
  : {
    transactionRef: `GOC-${row.admissionId?.admissionNo || ''}`,
    transferDate: today(),
    paymentMode: 'BankTransfer',
    notes: mode === 'revive' ? 'Revived transfer' : '',
  });

const TRANSFER_DIALOG = {
  transfer: { title: 'Transfer to GOC Account', button: 'Transfer', done: 'transferred to GOC account' },
  revive: { title: 'Revive GOC Transfer', button: 'Revive Transfer', done: 'revived and moved back to the GOC account' },
  edit: { title: 'Edit GOC Transfer', button: 'Save Changes', done: 'transfer details updated' },
};
const studentName = (a) => (a?.student ? `${a.student.firstName || ''} ${a.student.lastName || ''}`.trim() : '-');

// Breakdown of the GOC split, e.g. Bathery 25% = ₹25,000
const SharesTable = ({ shares, total }) => (
  <Table size="small">
    <TableHead>
      <TableRow>
        <TableCell>GOC</TableCell>
        <TableCell align="right">Share</TableCell>
        <TableCell align="right">Amount</TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {shares.map((s) => (
        <TableRow key={s.key}>
          <TableCell>{s.name}</TableCell>
          <TableCell align="right">{s.percentage}%</TableCell>
          <TableCell align="right">{formatCurrency(s.amount)}</TableCell>
        </TableRow>
      ))}
      <TableRow sx={{ '& td': { fontWeight: 700, borderBottom: 0 } }}>
        <TableCell>Total</TableCell>
        <TableCell align="right">{shares.reduce((sum, s) => sum + s.percentage, 0)}%</TableCell>
        <TableCell align="right">{formatCurrency(total)}</TableCell>
      </TableRow>
    </TableBody>
  </Table>
);

const GocPage = () => {
  const { isSuperAdmin } = useAuth();

  const [summary, setSummary] = useState(null);
  const [branches, setBranches] = useState([]);
  const [tab, setTab] = useState(0);
  const [message, setMessage] = useState(null); // { severity, text }

  // Contributions
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0 });
  const [filters, setFilters] = useState({ status: '', branchId: '' });

  // Distributions
  const [distributions, setDistributions] = useState([]);
  const [distLoading, setDistLoading] = useState(false);

  // Dialogs
  const [transferRow, setTransferRow] = useState(null);
  const [transferMode, setTransferMode] = useState('transfer'); // transfer | revive | edit
  const [transferForm, setTransferForm] = useState({ transactionRef: '', transferDate: today(), paymentMode: 'BankTransfer', notes: '' });
  const [reverseRow, setReverseRow] = useState(null);
  const [reverseReason, setReverseReason] = useState('');
  const [distributeOpen, setDistributeOpen] = useState(false);
  const [distributeForm, setDistributeForm] = useState({ distributionDate: today(), notes: '' });
  const [distDetail, setDistDetail] = useState(null);
  const [deleteDist, setDeleteDist] = useState(null);
  const [saving, setSaving] = useState(false);
  const [dialogError, setDialogError] = useState('');
  const [syncing, setSyncing] = useState(false);

  const fetchSummary = useCallback(async () => {
    try {
      const res = await gocService.getSummary(filters.branchId ? { branchId: filters.branchId } : {});
      setSummary(res.data.data);
    } catch (e) { console.error(e); }
  }, [filters.branchId]);

  const fetchContributions = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: pagination.page, limit: pagination.limit };
      if (filters.status) params.status = filters.status;
      if (filters.branchId) params.branchId = filters.branchId;
      const res = await gocService.getContributions(params);
      setContributions(res.data.data);
      setPagination((prev) => ({ ...prev, total: res.data.pagination.total }));
    } catch (e) { console.error(e); } finally { setLoading(false); }
  }, [pagination.page, pagination.limit, filters.status, filters.branchId]);

  const fetchDistributions = useCallback(async () => {
    setDistLoading(true);
    try {
      const res = await gocService.getDistributions();
      setDistributions(res.data.data);
    } catch (e) { console.error(e); } finally { setDistLoading(false); }
  }, []);

  useEffect(() => {
    if (isSuperAdmin) branchService.getActive().then((res) => setBranches(res.data.data));
  }, [isSuperAdmin]);
  useEffect(() => { if (isSuperAdmin) fetchSummary(); }, [isSuperAdmin, fetchSummary]);
  useEffect(() => { if (isSuperAdmin) fetchContributions(); }, [isSuperAdmin, fetchContributions]);
  useEffect(() => { if (isSuperAdmin) fetchDistributions(); }, [isSuperAdmin, fetchDistributions]);

  if (!isSuperAdmin) return <Navigate to="/dashboard" replace />;

  const refreshAll = () => Promise.all([fetchSummary(), fetchContributions(), fetchDistributions()]);
  const errorText = (e, fallback) => e.response?.data?.message || fallback;

  const setFilter = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  // ── Actions ────────────────────────────────────────────────
  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await gocService.sync();
      const { checked, contributions: count } = res.data.data;
      setMessage({ severity: 'success', text: `Checked ${checked} admissions — ${count} have a GOC share.` });
      await refreshAll();
    } catch (e) {
      setMessage({ severity: 'error', text: errorText(e, 'Sync failed') });
    } finally { setSyncing(false); }
  };

  const openTransfer = (row, mode) => {
    setTransferRow(row);
    setTransferMode(mode);
    setTransferForm(transferFormFor(row, mode));
    setDialogError('');
  };

  const handleTransfer = async () => {
    if (!transferForm.transactionRef.trim()) return setDialogError('Transaction reference number is required');
    if (!transferForm.transferDate) return setDialogError('Transfer date is required');
    setSaving(true);
    setDialogError('');
    try {
      if (transferMode === 'edit') await gocService.updateTransfer(transferRow._id, transferForm);
      else await gocService.recordTransfer(transferRow._id, transferForm);
      setTransferRow(null);
      setMessage({
        severity: 'success',
        text: `${transferRow.admissionId?.admissionNo}: ${formatCurrency(transferRow.gocAmount)} ${TRANSFER_DIALOG[transferMode].done}.`,
      });
      await refreshAll();
    } catch (e) { setDialogError(errorText(e, 'Transfer failed')); } finally { setSaving(false); }
  };

  const openReverse = (row) => {
    setReverseRow(row);
    setReverseReason('');
    setDialogError('');
  };

  const handleReverse = async () => {
    setSaving(true);
    setDialogError('');
    try {
      await gocService.reverseTransfer(reverseRow._id, { reason: reverseReason });
      setMessage({
        severity: 'success',
        text: `${reverseRow.admissionId?.admissionNo}: transfer reversed and its daybook entry removed. Use Revive to transfer it again.`,
      });
      setReverseRow(null);
      await refreshAll();
    } catch (e) {
      setDialogError(errorText(e, 'Could not reverse transfer'));
    } finally { setSaving(false); }
  };

  const openDistribute = () => {
    setDistributeForm({ distributionDate: today(), notes: '' });
    setDialogError('');
    setDistributeOpen(true);
  };

  const handleDistribute = async () => {
    setSaving(true);
    setDialogError('');
    try {
      const res = await gocService.createDistribution(distributeForm);
      setDistributeOpen(false);
      setMessage({ severity: 'success', text: `${formatCurrency(res.data.data.totalAmount)} distributed across GOC accounts.` });
      setTab(1);
      await refreshAll();
    } catch (e) { setDialogError(errorText(e, 'Distribution failed')); } finally { setSaving(false); }
  };

  const openDistDetail = async (row) => {
    try {
      const res = await gocService.getDistributionById(row._id);
      setDistDetail(res.data.data);
    } catch (e) { setMessage({ severity: 'error', text: errorText(e, 'Could not load distribution') }); }
  };

  const handleDeleteDist = async () => {
    setSaving(true);
    try {
      await gocService.deleteDistribution(deleteDist._id);
      setDeleteDist(null);
      setDistDetail(null);
      setMessage({ severity: 'success', text: 'Distribution deleted. Its amounts are back in the GOC account balance.' });
      await refreshAll();
    } catch (e) {
      setDeleteDist(null);
      setMessage({ severity: 'error', text: errorText(e, 'Could not delete distribution') });
    } finally { setSaving(false); }
  };

  // ── Table columns ──────────────────────────────────────────
  const contributionColumns = [
    {
      field: 'admissionNo', headerName: 'Admission', minWidth: 140,
      renderCell: (row) => row.admissionId?._id ? (
        <Link component={RouterLink} to={`/admissions/${row.admissionId._id}`} underline="hover">
          {row.admissionId.admissionNo}
        </Link>
      ) : '-',
    },
    { field: 'student', headerName: 'Student', minWidth: 160, renderCell: (row) => studentName(row.admissionId) },
    { field: 'branch', headerName: 'Branch', minWidth: 90, renderCell: (row) => row.branchId?.code || '-' },
    { field: 'eligibleAt', headerName: 'Commission Received On', minWidth: 120, renderCell: (row) => formatDate(row.eligibleAt) },
    { field: 'commissionReceived', headerName: 'Commission', align: 'right', minWidth: 110, renderCell: (row) => formatCurrency(row.commissionReceived) },
    { field: 'agentCommission', headerName: 'Agent Comm.', align: 'right', minWidth: 110, renderCell: (row) => formatCurrency(row.agentCommission) },
    { field: 'netProfit', headerName: 'Net Profit', align: 'right', minWidth: 110, renderCell: (row) => <Typography variant="body2" fontWeight={600}>{formatCurrency(row.netProfit)}</Typography> },
    { field: 'companyAmount', headerName: 'Company', align: 'right', minWidth: 110, renderCell: (row) => formatCurrency(row.companyAmount) },
    { field: 'gocAmount', headerName: 'GOC', align: 'right', minWidth: 100, renderCell: (row) => <Typography variant="body2" fontWeight={600} color="primary.main">{formatCurrency(row.gocAmount)}</Typography> },
    {
      field: 'status', headerName: 'Status', minWidth: 140,
      renderCell: (row) => {
        const s = GOC_STATUS[row.status] || { label: row.status, color: 'default' };
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0.5 }}>
            <Chip size="small" label={s.label} color={s.color} variant="outlined" />
            {row.needsReview?.flaggedAt && (
              <Tooltip title={row.needsReview.reason || ''}>
                <Chip size="small" label="Needs review" color="warning" />
              </Tooltip>
            )}
          </Box>
        );
      },
    },
    {
      field: 'transfer', headerName: 'Transfer Details', minWidth: 210, wrap: true,
      renderCell: (row) => {
        if (row.transfer?.transactionRef) {
          return (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Typography variant="body2">Ref: {row.transfer.transactionRef}</Typography>
                {row.transfer.isAutomatic && <Chip label="Auto" size="small" variant="outlined" sx={{ height: 18, fontSize: '0.65rem' }} />}
              </Box>
              <Typography variant="caption" color="text.secondary">
                {formatDate(row.transfer.transferDate)} · {row.transfer.paymentMode}
              </Typography>
            </Box>
          );
        }
        if (row.status === 'reversed' && row.reversal?.reversedAt) {
          return (
            <Box>
              <Typography variant="body2" color="error.main">Reversed {formatDate(row.reversal.reversedAt)}</Typography>
              <Typography variant="caption" color="text.secondary">
                {row.reversal.reason || 'No reason given'}
                {row.reversal.reversedBy ? ` · ${row.reversal.reversedBy.firstName} ${row.reversal.reversedBy.lastName}` : ''}
              </Typography>
            </Box>
          );
        }
        return '-';
      },
    },
    {
      field: 'actions', headerName: 'Actions', minWidth: 170, align: 'center',
      renderCell: (row) => {
        if (row.status === 'pending') {
          return (
            <Tooltip title="Automatic transfer did not complete — transfer it manually">
              <Button size="small" variant="contained" startIcon={<TransferIcon />} onClick={() => openTransfer(row, 'transfer')}>
                Transfer
              </Button>
            </Tooltip>
          );
        }
        if (row.status === 'reversed') {
          return (
            <Tooltip title="Transfer this GOC amount to the GOC account again">
              <Button size="small" variant="contained" startIcon={<ReviveIcon />} onClick={() => openTransfer(row, 'revive')}>
                Revive
              </Button>
            </Tooltip>
          );
        }
        if (row.status === 'transferred') {
          return (
            <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
              <Tooltip title="Edit reference no, date or mode">
                <IconButton size="small" onClick={() => openTransfer(row, 'edit')}><EditIcon fontSize="small" /></IconButton>
              </Tooltip>
              <Tooltip title="Reverse this transfer (removes the daybook entry)">
                <Button size="small" color="error" startIcon={<UndoIcon />} onClick={() => openReverse(row)}>
                  Reverse
                </Button>
              </Tooltip>
            </Box>
          );
        }
        return '-';
      },
    },
  ];

  const distributionColumns = [
    { field: 'distributionDate', headerName: 'Date', minWidth: 110, renderCell: (row) => formatDate(row.distributionDate) },
    { field: 'totalAmount', headerName: 'Total Distributed', align: 'right', minWidth: 140, renderCell: (row) => <Typography variant="body2" fontWeight={600}>{formatCurrency(row.totalAmount)}</Typography> },
    ...(summary?.distributionPreview || []).map((share) => ({
      field: share.key,
      headerName: share.name,
      align: 'right',
      minWidth: 130,
      renderCell: (row) => formatCurrency(row.shares?.find((s) => s.key === share.key)?.amount || 0),
    })),
    { field: 'contributionCount', headerName: 'Admissions', align: 'right', minWidth: 100 },
    { field: 'createdBy', headerName: 'By', minWidth: 130, renderCell: (row) => row.createdBy ? `${row.createdBy.firstName} ${row.createdBy.lastName}` : '-' },
    { field: 'notes', headerName: 'Notes', minWidth: 160, renderCell: (row) => row.notes || '-' },
  ];

  const gocBalance = summary?.gocAccountBalance?.gocAmount || 0;
  const pct = summary?.gocPercentage ?? 10;

  return (
    <Box>
      <PageHeader
        title="GOC"
        subtitle={`${pct}% of each admission's net profit is transferred to the GOC account automatically once its commission is received`}
      >
        <Button variant="outlined" startIcon={<SyncIcon />} onClick={handleSync} disabled={syncing}>
          {syncing ? 'Syncing...' : 'Sync Admissions'}
        </Button>
        <Button variant="contained" color="secondary" startIcon={<DistributeIcon />} onClick={openDistribute} disabled={gocBalance <= 0}>
          Distribute GOC
        </Button>
      </PageHeader>

      {message && (
        <Alert severity={message.severity} onClose={() => setMessage(null)} sx={{ mb: 3 }}>
          {message.text}
        </Alert>
      )}

      {summary?.needsReview?.count > 0 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {summary.needsReview.count} distributed GOC share(s) ({formatCurrency(summary.needsReview.gocAmount)}) no longer
          match their admission: the commission was deleted or changed after it was distributed
          (now {formatCurrency(summary.needsReview.currentGocAmount)}). They are marked “Needs review” below.
          Delete the distribution to re-check them, or adjust the payout outside the system.
        </Alert>
      )}

      {/* Profit breakdown */}
      {summary && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={4} lg={2}>
            <StatCard title="Net Profit" value={formatCurrency(summary.totalNetProfit)} subtitle="Commission received − agent commission" icon={<TrendingUp />} />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2}>
            <StatCard title={`Company (${100 - pct}%)`} value={formatCurrency(summary.totalCompany)} subtitle="Retained by company" icon={<Business />} color="success" />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2}>
            <StatCard title={`Total GOC (${pct}%)`} value={formatCurrency(summary.totalGoc)} subtitle="All GOC shares accrued" icon={<Savings />} />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2}>
            <StatCard
              title="Not Transferred"
              value={formatCurrency(summary.pendingTransfer.gocAmount + (summary.reversed?.gocAmount || 0))}
              subtitle={`${summary.reversed?.count || 0} reversed · ${summary.pendingTransfer.count} pending`}
              icon={<HourglassEmpty />}
              color="warning"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2}>
            <StatCard variant="dark" title="GOC Account Balance" value={formatCurrency(gocBalance)} subtitle={`${summary.gocAccountBalance.count} transfer(s) awaiting distribution`} icon={<AccountBalance />} />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2}>
            <StatCard title="Distributed" value={formatCurrency(summary.distributed.gocAmount)} subtitle={`${distributions.length} distribution(s)`} icon={<TaskAlt />} color="success" />
          </Grid>
        </Grid>
      )}

      {/* Next distribution preview */}
      {summary && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 1, mb: 2 }}>
              <Typography variant="h6">Next Distribution</Typography>
              <Typography variant="body2" color="text.secondary">
                Split of the current GOC account balance of {formatCurrency(gocBalance)}
              </Typography>
            </Box>
            <Grid container spacing={2}>
              {summary.distributionPreview.map((s) => (
                <Grid item xs={6} md={3} key={s.key}>
                  <Box sx={{ p: 2, borderRadius: 2, border: 1, borderColor: 'divider' }}>
                    <Typography variant="body2" color="text.secondary">{s.name}</Typography>
                    <Typography variant="h6" sx={{ fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(s.amount)}</Typography>
                    <Typography variant="caption" color="text.secondary">{s.percentage}% share</Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Tab label="GOC per Admission" />
        <Tab label={`Distributions (${distributions.length})`} />
      </Tabs>

      {tab === 0 && (
        <>
          <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Status</InputLabel>
              <Select label="Status" value={filters.status} onChange={(e) => setFilter('status', e.target.value)}>
                <MenuItem value="">All</MenuItem>
                {Object.entries(GOC_STATUS).map(([value, s]) => <MenuItem key={value} value={value}>{s.label}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Branch</InputLabel>
              <Select label="Branch" value={filters.branchId} onChange={(e) => setFilter('branchId', e.target.value)}>
                <MenuItem value="">All Branches</MenuItem>
                {branches.map((b) => <MenuItem key={b._id} value={b._id}>{b.name}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>
          <DataTable
            columns={contributionColumns}
            data={contributions}
            loading={loading}
            pagination={pagination}
            onPageChange={(p) => setPagination((prev) => ({ ...prev, page: p }))}
            onRowsPerPageChange={(l) => setPagination((prev) => ({ ...prev, limit: l, page: 1 }))}
            emptyMessage="No GOC yet — GOC appears here once an admission's commission is fully received. Use 'Sync Admissions' to pick up older admissions."
          />
        </>
      )}

      {tab === 1 && (
        <DataTable
          columns={distributionColumns}
          data={distributions}
          loading={distLoading}
          onRowClick={openDistDetail}
          emptyMessage="No distributions yet"
        />
      )}

      {/* Transfer to GOC account */}
      <Dialog open={!!transferRow} onClose={() => !saving && setTransferRow(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{TRANSFER_DIALOG[transferMode].title}</DialogTitle>
        <DialogContent>
          {dialogError && <Alert severity="error" sx={{ mb: 2 }}>{dialogError}</Alert>}
          {transferRow && (
            <Box sx={{ mb: 3, p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
              <Typography variant="body2" color="text.secondary">
                {transferRow.admissionId?.admissionNo} · {studentName(transferRow.admissionId)}
              </Typography>
              <Grid container spacing={1} sx={{ mt: 1 }}>
                <Grid item xs={4}><Typography variant="caption" color="text.secondary">Net Profit</Typography><Typography>{formatCurrency(transferRow.netProfit)}</Typography></Grid>
                <Grid item xs={4}><Typography variant="caption" color="text.secondary">Company ({100 - transferRow.gocPercentage}%)</Typography><Typography>{formatCurrency(transferRow.companyAmount)}</Typography></Grid>
                <Grid item xs={4}><Typography variant="caption" color="text.secondary">GOC ({transferRow.gocPercentage}%)</Typography><Typography fontWeight={700} color="primary.main">{formatCurrency(transferRow.gocAmount)}</Typography></Grid>
              </Grid>
            </Box>
          )}
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth required label="Transaction Reference No."
                value={transferForm.transactionRef}
                onChange={(e) => setTransferForm((f) => ({ ...f, transactionRef: e.target.value }))}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth required type="date" label="Transfer Date" InputLabelProps={{ shrink: true }}
                value={transferForm.transferDate}
                onChange={(e) => setTransferForm((f) => ({ ...f, transferDate: e.target.value }))}
              />
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth required>
                <InputLabel>Mode of Payment</InputLabel>
                <Select label="Mode of Payment" value={transferForm.paymentMode} onChange={(e) => setTransferForm((f) => ({ ...f, paymentMode: e.target.value }))}>
                  {PAYMENT_MODES.map((m) => <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth multiline minRows={2} label="Notes"
                value={transferForm.notes}
                onChange={(e) => setTransferForm((f) => ({ ...f, notes: e.target.value }))}
              />
            </Grid>
          </Grid>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
            {transferMode === 'edit'
              ? `The daybook entry is updated to match (${transferForm.paymentMode === 'Cash' ? 'Cash' : 'Bank'} account).`
              : `A "GOC Transfer" expense is added to the daybook (${transferForm.paymentMode === 'Cash' ? 'Cash' : 'Bank'} account) for this branch.`}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTransferRow(null)} disabled={saving}>Cancel</Button>
          <Button variant="contained" onClick={handleTransfer} disabled={saving}>
            {saving
              ? 'Saving...'
              : `${TRANSFER_DIALOG[transferMode].button}${transferMode === 'edit' || !transferRow ? '' : ` ${formatCurrency(transferRow.gocAmount)}`}`}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Distribute GOC balance */}
      <Dialog open={distributeOpen} onClose={() => !saving && setDistributeOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Distribute GOC Account</DialogTitle>
        <DialogContent>
          {dialogError && <Alert severity="error" sx={{ mb: 2 }}>{dialogError}</Alert>}
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            The full GOC account balance of <strong>{formatCurrency(gocBalance)}</strong> from{' '}
            {summary?.gocAccountBalance?.count || 0} transfer(s) will be split as follows.
          </Typography>
          {summary && <SharesTable shares={summary.distributionPreview} total={gocBalance} />}
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth type="date" label="Distribution Date" InputLabelProps={{ shrink: true }}
                value={distributeForm.distributionDate}
                onChange={(e) => setDistributeForm((f) => ({ ...f, distributionDate: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth multiline minRows={2} label="Notes"
                value={distributeForm.notes}
                onChange={(e) => setDistributeForm((f) => ({ ...f, notes: e.target.value }))}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDistributeOpen(false)} disabled={saving}>Cancel</Button>
          <Button variant="contained" color="secondary" onClick={handleDistribute} disabled={saving || gocBalance <= 0}>
            {saving ? 'Distributing...' : 'Confirm Distribution'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Distribution details */}
      <Dialog open={!!distDetail} onClose={() => setDistDetail(null)} maxWidth="md" fullWidth>
        {distDetail && (
          <>
            <DialogTitle>
              GOC Distribution · {formatDate(distDetail.distribution.distributionDate)}
            </DialogTitle>
            <DialogContent>
              <SharesTable shares={distDetail.distribution.shares} total={distDetail.distribution.totalAmount} />
              {distDetail.distribution.notes && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Notes: {distDetail.distribution.notes}
                </Typography>
              )}
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Included admissions ({distDetail.contributions.length})
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Admission</TableCell>
                    <TableCell>Student</TableCell>
                    <TableCell>Branch</TableCell>
                    <TableCell>Transfer Ref</TableCell>
                    <TableCell align="right">Net Profit</TableCell>
                    <TableCell align="right">GOC</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {distDetail.contributions.map((c) => (
                    <TableRow key={c._id}>
                      <TableCell>{c.admissionId?.admissionNo || '-'}</TableCell>
                      <TableCell>{studentName(c.admissionId)}</TableCell>
                      <TableCell>{c.branchId?.code || '-'}</TableCell>
                      <TableCell>{c.transfer?.transactionRef || '-'}</TableCell>
                      <TableCell align="right">{formatCurrency(c.netProfit)}</TableCell>
                      <TableCell align="right">{formatCurrency(c.gocAmount)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </DialogContent>
            <DialogActions>
              <Button color="error" onClick={() => setDeleteDist(distDetail.distribution)} sx={{ mr: 'auto' }}>
                Delete Distribution
              </Button>
              <Button onClick={() => setDistDetail(null)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Reverse a transfer */}
      <Dialog open={!!reverseRow} onClose={() => !saving && setReverseRow(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Reverse GOC Transfer</DialogTitle>
        <DialogContent>
          {dialogError && <Alert severity="error" sx={{ mb: 2 }}>{dialogError}</Alert>}
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Reverse the {formatCurrency(reverseRow?.gocAmount)} transfer for {reverseRow?.admissionId?.admissionNo}?
            Its daybook entry will be removed. It won&apos;t be transferred automatically again; use
            <strong> Revive</strong> when you want it back in the GOC account.
          </Typography>
          <TextField
            fullWidth multiline minRows={2} label="Reason (optional)"
            value={reverseReason}
            onChange={(e) => setReverseReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReverseRow(null)} disabled={saving}>Cancel</Button>
          <Button variant="contained" color="error" startIcon={<UndoIcon />} onClick={handleReverse} disabled={saving}>
            {saving ? 'Reversing...' : 'Reverse Transfer'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={!!deleteDist}
        title="Delete Distribution"
        message={`Delete this ${formatCurrency(deleteDist?.totalAmount)} distribution? The amounts go back to the GOC account balance so they can be distributed again.`}
        confirmLabel="Delete"
        confirmColor="error"
        loading={saving}
        onConfirm={handleDeleteDist}
        onCancel={() => setDeleteDist(null)}
      />
    </Box>
  );
};

export default GocPage;
