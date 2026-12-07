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
} from '@mui/material';
import { tokens } from '../../theme';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  Tune as TuneIcon,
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
  collapsible: collapsibleProp,
}) => {
  const ranges =
    dateRanges ||
    (showDateRange
      ? [{ startField: 'startDate', endField: 'endDate', startLabel: 'Start Date', endLabel: 'End Date' }]
      : []);

  // Keep the bar to one calm row: tuck filters behind a "Filters" button when there are many
  const collapsible = collapsibleProp ?? filters.length + ranges.length > 3;
  const [expanded, setExpanded] = useState(false);

  const activeCount =
    filters.filter((f) => values[f.field]).length +
    ranges.filter((r) => values[r.startField] || values[r.endField]).length;
  const hasAnything = Boolean(values.search) || activeCount > 0;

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
            textField: { size: 'small', sx: { width: 180 } },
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
            textField: { size: 'small', sx: { width: 180 } },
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
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          placeholder={searchPlaceholder}
          value={values.search || ''}
          onChange={(e) => handleChange('search', e.target.value)}
          onKeyPress={handleKeyPress}
          size="small"
          sx={{
            flex: { xs: '1 1 100%', sm: '0 1 320px' },
            '& .MuiOutlinedInput-root': { bgcolor: tokens.band },
            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'transparent' },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: tokens.ink }} />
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
            variant={expanded ? 'outlined' : 'text'}
            startIcon={<TuneIcon />}
            onClick={() => setExpanded(!expanded)}
            sx={{ color: tokens.ink }}
          >
            Filters{activeCount > 0 ? ` (${activeCount})` : ''}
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

        <Button variant="contained" onClick={handleSearch}>
          Search
        </Button>
        {hasAnything && (
          <Button onClick={handleClear} sx={{ color: 'text.secondary' }}>
            Clear
          </Button>
        )}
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
    </Box>
  );
};

export default SearchFilters;
