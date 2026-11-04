import { createTheme, alpha } from '@mui/material/styles';

// Design tokens — warm neutral canvas, crimson accent, ink-black highlights
export const tokens = {
  canvas: '#EDEBEB', // app background behind the panels
  surface: '#F7F6F6', // main content panel
  card: '#FFFFFF',
  ink: '#151515',
  muted: '#8E8A8B',
  line: '#ECE9E9',
  crimson: '#D13B53',
  crimsonDark: '#B32D44',
  crimsonSoft: '#FBE9EC',
  radius: { card: 20, panel: 32, pill: 999 },
};

const shades = (main, light, dark, soft) => ({
  main,
  light,
  dark,
  contrastText: '#fff',
  50: soft,
  100: alpha(main, 0.14),
  200: alpha(main, 0.28),
  300: alpha(main, 0.42),
});

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: shades(tokens.crimson, '#E0687C', tokens.crimsonDark, tokens.crimsonSoft),
    secondary: shades(tokens.ink, '#3A3A3A', '#000000', '#F1F0F0'),
    success: shades('#2F9E6B', '#4DBB88', '#237A52', '#E8F5EE'),
    warning: shades('#E08A1E', '#F0A646', '#B86E12', '#FDF2E3'),
    error: shades('#D13B53', '#E0687C', '#B32D44', '#FBE9EC'),
    info: shades('#3B6FD1', '#6A92E0', '#2C56A8', '#E9EFFB'),
    background: {
      default: tokens.surface,
      paper: tokens.card,
    },
    text: {
      primary: tokens.ink,
      secondary: tokens.muted,
      disabled: '#BDB9BA',
    },
    divider: tokens.line,
    action: {
      hover: alpha(tokens.ink, 0.04),
      selected: alpha(tokens.crimson, 0.08),
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 700, fontSize: '2.5rem', letterSpacing: '-0.03em' },
    h2: { fontWeight: 700, fontSize: '2rem', letterSpacing: '-0.025em' },
    h3: { fontWeight: 700, fontSize: '1.75rem', letterSpacing: '-0.02em' },
    h4: { fontWeight: 600, fontSize: '1.5rem', letterSpacing: '-0.02em' },
    h5: { fontWeight: 600, fontSize: '1.25rem', letterSpacing: '-0.01em' },
    h6: { fontWeight: 600, fontSize: '1rem' },
    subtitle2: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 500 },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
    'none',
    '0 1px 2px rgba(21,21,21,0.04)',
    '0 2px 6px rgba(21,21,21,0.05)',
    ...Array(22).fill('0 8px 28px rgba(21,21,21,0.10)'),
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: tokens.canvas },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: tokens.radius.pill,
          padding: '8px 18px',
        },
        sizeSmall: { padding: '5px 14px' },
        sizeLarge: { padding: '12px 24px' },
        outlined: {
          borderColor: tokens.line,
          backgroundColor: tokens.card,
          color: tokens.ink,
          '&:hover': { borderColor: '#D9D5D5', backgroundColor: '#FAFAFA' },
        },
        outlinedPrimary: {
          color: tokens.crimson,
          borderColor: alpha(tokens.crimson, 0.35),
        },
        text: { '&:hover': { backgroundColor: alpha(tokens.ink, 0.04) } },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: { '&:hover': { backgroundColor: alpha(tokens.ink, 0.05) } },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          borderRadius: tokens.radius.card,
          border: `1px solid ${tokens.line}`,
          boxShadow: '0 1px 2px rgba(21,21,21,0.03)',
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: { padding: 20, '&:last-child': { paddingBottom: 20 } },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { borderRadius: tokens.radius.card, backgroundImage: 'none' },
        outlined: { borderColor: tokens.line },
        elevation1: {
          border: `1px solid ${tokens.line}`,
          boxShadow: '0 1px 2px rgba(21,21,21,0.03)',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 24, border: 'none' },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: { fontWeight: 600, fontSize: '1.15rem', padding: '20px 24px 12px' },
      },
    },
    MuiDialogActions: {
      styleOverrides: { root: { padding: '12px 24px 20px', gap: 8 } },
    },
    MuiMenu: {
      styleOverrides: {
        paper: { borderRadius: 16, border: `1px solid ${tokens.line}` },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: { borderRadius: 10, margin: '2px 6px', fontSize: '0.9rem' },
      },
    },
    MuiPopover: {
      styleOverrides: { paper: { borderRadius: 16 } },
    },
    MuiTextField: {
      defaultProps: {
        size: 'small',
        variant: 'outlined',
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: tokens.card,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: tokens.line },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#D3CFCF' },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: tokens.ink,
            borderWidth: 1,
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: { '&.Mui-focused': { color: tokens.ink } },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: tokens.radius.pill, fontWeight: 500 },
        filled: ({ ownerState, theme: t }) => {
          const c = ownerState.color;
          if (!c || c === 'default') {
            return { backgroundColor: '#F1F0F0', color: tokens.ink };
          }
          return {
            backgroundColor: t.palette[c][50],
            color: t.palette[c].dark,
          };
        },
        outlined: { borderColor: tokens.line, backgroundColor: tokens.card },
      },
    },
    MuiTableContainer: {
      styleOverrides: { root: { borderRadius: tokens.radius.card } },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: `1px solid ${tokens.line}`, padding: '12px 16px' },
        sizeSmall: { padding: '10px 16px' },
        head: {
          fontWeight: 500,
          fontSize: '0.8rem',
          color: tokens.muted,
          backgroundColor: tokens.card,
        },
        stickyHeader: { backgroundColor: tokens.card },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&.MuiTableRow-hover:hover': { backgroundColor: '#FAF9F9' },
        },
      },
    },
    MuiTablePagination: {
      styleOverrides: {
        root: { borderTop: `1px solid ${tokens.line}` },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 40 },
        indicator: { height: 2, borderRadius: 2 },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: { minHeight: 40, fontWeight: 500, textTransform: 'none' },
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: {
          backgroundColor: tokens.card,
          borderRadius: tokens.radius.pill,
          border: `1px solid ${tokens.line}`,
          padding: 3,
          gap: 2,
        },
        grouped: {
          border: 'none !important',
          borderRadius: `${tokens.radius.pill}px !important`,
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          padding: '5px 14px',
          color: tokens.ink,
          '&.Mui-selected, &.Mui-selected:hover': {
            backgroundColor: tokens.ink,
            color: '#fff',
          },
        },
      },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 14 } },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { backgroundColor: tokens.ink, borderRadius: 8, fontSize: '0.75rem' },
      },
    },
    MuiDivider: {
      styleOverrides: { root: { borderColor: tokens.line } },
    },
    MuiAvatar: {
      styleOverrides: { root: { fontWeight: 600, fontSize: '0.85rem' } },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 999, height: 6, backgroundColor: '#F1F0F0' },
        bar: { borderRadius: 999 },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: { borderRight: 'none', backgroundColor: tokens.canvas },
      },
    },
  },
});

export default theme;
