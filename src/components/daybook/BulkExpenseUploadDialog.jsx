import { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, Grid, Typography,
  FormControl, InputLabel, Select, MenuItem, Alert, Chip, Table, TableHead, TableBody,
  TableRow, TableCell, TableContainer, Tooltip, FormControlLabel, Checkbox, Stepper, Step,
  StepLabel, Link,
} from '@mui/material';
import { CloudUpload, Download, InsertDriveFile } from '@mui/icons-material';
import { daybookService } from '../../api/services';
import { formatCurrency } from '../../utils/formatters';

const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 6 }, (_, i) => THIS_YEAR - i);
const STEPS = ['Upload sheet', 'Review', 'Done'];

const errorText = (e, fallback) => e.response?.data?.message || fallback;
const rowTotal = (row) => Object.values(row.amounts).reduce((a, b) => a + b, 0);

/**
 * Upload a branch's monthly expense sheet (Excel), review how its columns map
 * to daybook categories, then create one daybook entry per month × category.
 */
const BulkExpenseUploadDialog = ({ open, onClose, branches, onImported }) => {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ branchId: '', year: THIS_YEAR, account: 'Cash', sheetName: '' });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [skipExisting, setSkipExisting] = useState(true);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setStep(0);
    setForm({ branchId: branches.length === 1 ? branches[0]._id : '', year: THIS_YEAR, account: 'Cash', sheetName: '' });
    setFile(null);
    setPreview(null);
    setSkipExisting(true);
    setResult(null);
    setError('');
  }, [open, branches]);

  const downloadTemplate = async () => {
    try {
      const res = await daybookService.bulkExpenseTemplate(form.year);
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `monthly-expenses-${form.year}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) { setError(errorText(e, 'Could not download template')); }
  };

  const runPreview = async (sheetName = form.sheetName) => {
    if (!form.branchId) return setError('Select a branch');
    if (!file) return setError('Choose the Excel file to upload');
    setBusy(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('branchId', form.branchId);
      fd.append('year', form.year);
      if (sheetName) fd.append('sheetName', sheetName);
      const res = await daybookService.bulkExpensePreview(fd);
      setPreview(res.data.data);
      setForm((f) => ({ ...f, sheetName: res.data.data.sheetName }));
      setStep(1);
    } catch (e) { setError(errorText(e, 'Could not read the file')); } finally { setBusy(false); }
  };

  const runImport = async () => {
    const entries = preview.rows.flatMap((r) =>
      Object.entries(r.amounts).map(([category, amount]) => ({ month: r.month, category, amount })));
    setBusy(true);
    setError('');
    try {
      const res = await daybookService.bulkExpenseImport({
        branchId: form.branchId, year: form.year, account: form.account, entries, skipExisting,
      });
      setResult(res.data.data);
      setStep(2);
      onImported?.();
    } catch (e) { setError(errorText(e, 'Import failed')); } finally { setBusy(false); }
  };

  const hasErrors = preview?.errors?.length > 0;
  const columnTotal = (category) => preview.rows.reduce((sum, r) => sum + (r.amounts[category] || 0), 0);
  const toImport = preview
    ? preview.summary.entries - (skipExisting ? preview.summary.conflicts : 0)
    : 0;

  return (
    <Dialog open={open} onClose={() => !busy && onClose()} maxWidth={step === 1 ? 'xl' : 'sm'} fullWidth>
      <DialogTitle>Bulk Upload Monthly Expenses</DialogTitle>
      <DialogContent>
        <Stepper activeStep={step} sx={{ mb: 3, mt: 1 }}>
          {STEPS.map((s) => <Step key={s}><StepLabel>{s}</StepLabel></Step>)}
        </Stepper>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {/* Step 1 — choose branch, year, account and file */}
        {step === 0 && (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Branch</InputLabel>
                <Select label="Branch" value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })}>
                  {branches.map((b) => <MenuItem key={b._id} value={b._id}>{b.name}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth required>
                <InputLabel>Year</InputLabel>
                <Select label="Year" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })}>
                  {YEARS.map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth required>
                <InputLabel>Paid From</InputLabel>
                <Select label="Paid From" value={form.account} onChange={(e) => setForm({ ...form, account: e.target.value })}>
                  <MenuItem value="Cash">Cash</MenuItem>
                  <MenuItem value="Bank">Bank</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Button component="label" variant="outlined" fullWidth startIcon={file ? <InsertDriveFile /> : <CloudUpload />} sx={{ py: 2, borderStyle: 'dashed' }}>
                {file ? file.name : 'Choose Excel file (.xlsx)'}
                <input
                  hidden type="file" accept=".xlsx"
                  onChange={(e) => { setFile(e.target.files?.[0] || null); setForm((f) => ({ ...f, sheetName: '' })); }}
                />
              </Button>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary">
                One row per month (JAN…DEC) and one column per expense, like the branch expense sheet.
                TOTAL and GRAND TOTAL are ignored. Each amount becomes a daybook entry dated the last day of its month.{' '}
                <Link component="button" type="button" onClick={downloadTemplate} sx={{ verticalAlign: 'baseline' }}>
                  <Download sx={{ fontSize: 14, verticalAlign: 'middle' }} /> Download template
                </Link>
              </Typography>
            </Grid>
          </Grid>
        )}

        {/* Step 2 — review mapping and amounts */}
        {step === 1 && preview && (
          <Box>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', mb: 2 }}>
              <Typography variant="body2">
                <strong>{preview.branch.name}</strong> · {preview.year} · paid from <strong>{form.account}</strong>
              </Typography>
              {preview.sheetNames.length > 1 && (
                <FormControl size="small" sx={{ minWidth: 180 }}>
                  <InputLabel>Sheet</InputLabel>
                  <Select label="Sheet" value={form.sheetName} onChange={(e) => runPreview(e.target.value)} disabled={busy}>
                    {preview.sheetNames.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                  </Select>
                </FormControl>
              )}
            </Box>

            {hasErrors && (
              <Alert severity="error" sx={{ mb: 2 }}>
                Fix these in the sheet and upload again:
                <ul style={{ margin: '4px 0 0', paddingLeft: 20 }}>{preview.errors.map((e) => <li key={e}>{e}</li>)}</ul>
              </Alert>
            )}
            {preview.unmatchedColumns.length > 0 && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                These columns don&apos;t match a daybook category and will be ignored: <strong>{preview.unmatchedColumns.join(', ')}</strong>
              </Alert>
            )}
            {preview.summary.conflicts > 0 && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                {preview.summary.conflicts} amount(s), highlighted below, already have a daybook entry for that month and category.
                <FormControlLabel
                  sx={{ display: 'block', mt: 0.5 }}
                  control={<Checkbox size="small" checked={skipExisting} onChange={(e) => setSkipExisting(e.target.checked)} />}
                  label={skipExisting ? 'Skip these (recommended, avoids counting twice)' : 'Import these too'}
                />
              </Alert>
            )}

            <Typography variant="subtitle2" sx={{ mb: 1 }}>Column mapping</Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2 }}>
              {preview.columns.map((c) => (
                <Chip
                  key={c.category}
                  size="small"
                  variant="outlined"
                  label={`${c.label} - ${c.header}${c.type !== 'expense' ? ` (${c.type})` : ''}`}
                />
              ))}
            </Box>

            <TableContainer sx={{ maxHeight: 420, border: 1, borderColor: 'divider', borderRadius: 1 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Month</TableCell>
                    {preview.columns.map((c) => (
                      <TableCell key={c.category} align="right" sx={{ fontWeight: 700, minWidth: 90, lineHeight: 1.2 }}>
                        {c.label}
                        {c.type !== 'expense' && <Typography variant="caption" display="block" color="text.secondary">{c.type}</Typography>}
                      </TableCell>
                    ))}
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {preview.rows.map((r) => (
                    <TableRow key={r.month} hover>
                      <TableCell sx={{ fontWeight: 600 }}>{r.monthLabel}</TableCell>
                      {preview.columns.map((c) => {
                        const amount = r.amounts[c.category];
                        const existing = r.existing?.[c.category];
                        const cell = (
                          <TableCell
                            key={c.category}
                            align="right"
                            sx={{
                              fontVariantNumeric: 'tabular-nums',
                              color: amount ? 'text.primary' : 'text.disabled',
                              ...(existing && { bgcolor: 'warning.50', textDecoration: skipExisting ? 'line-through' : 'none' }),
                            }}
                          >
                            {amount ? formatCurrency(amount) : '–'}
                          </TableCell>
                        );
                        return existing ? (
                          <Tooltip key={c.category} title={`Daybook already has ${existing.count} entr${existing.count > 1 ? 'ies' : 'y'} (${formatCurrency(existing.amount)}) for this month`}>
                            {cell}
                          </Tooltip>
                        ) : cell;
                      })}
                      <TableCell align="right" sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                        {rowTotal(r) ? formatCurrency(rowTotal(r)) : '–'}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow sx={{ '& td': { fontWeight: 700, borderTop: 2, borderColor: 'divider' } }}>
                    <TableCell>Grand Total</TableCell>
                    {preview.columns.map((c) => (
                      <TableCell key={c.category} align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                        {formatCurrency(columnTotal(c.category))}
                      </TableCell>
                    ))}
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>{formatCurrency(preview.summary.totalAmount)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* Step 3 — result */}
        {step === 2 && result && (
          <Box>
            <Alert severity={result.failed ? 'warning' : 'success'} sx={{ mb: 2 }}>
              {result.created} daybook entries created ({formatCurrency(result.totalAmount)})
              {result.skipped ? `, ${result.skipped} skipped` : ''}
              {result.failed ? `, ${result.failed} failed` : ''}.
            </Alert>
            {[...result.skippedEntries, ...result.failedEntries].length > 0 && (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Month</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell>Not imported because</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[...result.skippedEntries, ...result.failedEntries].map((e) => (
                    <TableRow key={`${e.month}-${e.category}`}>
                      <TableCell>{e.monthLabel}</TableCell>
                      <TableCell>{e.label}</TableCell>
                      <TableCell align="right">{formatCurrency(e.amount)}</TableCell>
                      <TableCell>{e.reason}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        {step === 0 && (
          <>
            <Button onClick={onClose} disabled={busy}>Cancel</Button>
            <Button variant="contained" onClick={() => runPreview()} disabled={busy || !file || !form.branchId}>
              {busy ? 'Reading...' : 'Preview'}
            </Button>
          </>
        )}
        {step === 1 && (
          <>
            <Button onClick={() => { setStep(0); setError(''); }} disabled={busy} sx={{ mr: 'auto' }}>Back</Button>
            <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
              {toImport} entr{toImport === 1 ? 'y' : 'ies'} will be created
            </Typography>
            <Button variant="contained" onClick={runImport} disabled={busy || hasErrors || toImport <= 0}>
              {busy ? 'Importing...' : 'Import'}
            </Button>
          </>
        )}
        {step === 2 && <Button variant="contained" onClick={onClose}>Close</Button>}
      </DialogActions>
    </Dialog>
  );
};

export default BulkExpenseUploadDialog;
