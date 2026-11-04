import { useState } from 'react';
import {
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  InputAdornment,
  IconButton,
  Collapse,
  Paper,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  FilterList as FilterIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
} from '@mui/icons-material';

const SearchFilters = ({
  searchPlaceholder = 'Search...',
  filters = [],
  values = {},
  onChange,
  onSearch,
  onClear,
  showDateRange = false,
  // [{ startField, endField, startLabel, endLabel }]; defaults to startDate/endDate when showDateRange is set
  dateRanges,
  collapsible = false,
}) => {
  const [expanded, setExpanded] = useState(!collapsible);

  const ranges =
    dateRanges ||
    (showDateRange
      ? [{ startField: 'startDate', endField: 'endDate', startLabel: 'Start Date', endLabel: 'End Date' }]
      : []);

  const handleChange = (field, value) => {
    onChange({ ...values, [field]: value });
  };

  const handleSearch = () => {
    onSearch?.(values);
  };

  const handleClear = () => {
    const clearedValues = { search: '' };
    filters.forEach((f) => {
      clearedValues[f.field] = '';
    });
    ranges.forEach((r) => {
      clearedValues[r.startField] = null;
      clearedValues[r.endField] = null;
    });
    onChange(clearedValues);
    onClear?.(clearedValues);
  };

  const renderDateRanges = () =>
    ranges.map((r) => (
      <Box key={r.startField} sx={{ display: 'flex', gap: 1 }}>
        <DatePicker
          label={r.startLabel}
          value={values[r.startField] || null}
          onChange={(date) => handleChange(r.startField, date)}
          format="dd/MM/yyyy"
          maxDate={values[r.endField] || undefined}
          slotProps={{
            textField: { size: 'small', sx: { width: 165 } },
            field: { clearable: true },
          }}
        />
        <DatePicker
          label={r.endLabel}
          value={values[r.endField] || null}
          onChange={(date) => handleChange(r.endField, date)}
          format="dd/MM/yyyy"
          minDate={values[r.startField] || undefined}
          slotProps={{
            textField: { size: 'small', sx: { width: 165 } },
            field: { clearable: true },
          }}
        />
      </Box>
    ));

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <Paper elevation={1} sx={{ p: 2, mb: 2.5 }}>
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          placeholder={searchPlaceholder}
          value={values.search || ''}
          onChange={(e) => handleChange('search', e.target.value)}
          onKeyPress={handleKeyPress}
          size="small"
          sx={{ minWidth: 250, '& .MuiOutlinedInput-root': { borderRadius: 999, bgcolor: 'background.default' } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
            endAdornment: values.search && (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => handleChange('search', '')}
                >
                  <ClearIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        {collapsible && (
          <Button
            size="small"
            startIcon={expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? 'Less Filters' : 'More Filters'}
          </Button>
        )}

        {!collapsible && (
          <>
            {filters.map((filter) => (
              <FormControl key={filter.field} size="small" sx={{ minWidth: 150 }}>
                <InputLabel>{filter.label}</InputLabel>
                <Select
                  value={values[filter.field] || ''}
                  onChange={(e) => handleChange(filter.field, e.target.value)}
                  label={filter.label}
                >
                  <MenuItem value="">All</MenuItem>
                  {filter.options.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            ))}

            {renderDateRanges()}
          </>
        )}

        <Button variant="contained" color="secondary" onClick={handleSearch}>
          Search
        </Button>
        <Button variant="outlined" onClick={handleClear}>
          Clear
        </Button>
      </Box>

      {collapsible && (
        <Collapse in={expanded}>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mt: 2 }}>
            {filters.map((filter) => (
              <FormControl key={filter.field} size="small" sx={{ minWidth: 150 }}>
                <InputLabel>{filter.label}</InputLabel>
                <Select
                  value={values[filter.field] || ''}
                  onChange={(e) => handleChange(filter.field, e.target.value)}
                  label={filter.label}
                >
                  <MenuItem value="">All</MenuItem>
                  {filter.options.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            ))}

            {renderDateRanges()}
          </Box>
        </Collapse>
      )}
    </Paper>
  );
};

export default SearchFilters;
