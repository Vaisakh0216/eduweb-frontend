import { createTheme, alpha } from '@mui/material/styles';

// Design tokens — white panels, soft beige band, light blue actions
export const tokens = {
  canvas: '#FFFFFF', // sidebar + app background
  surface: '#FFFFFF', // main content area
  band: '#F4F4EF', // soft beige band behind header / highlights
  card: '#FFFFFF',
  // Text is a calm navy tinted with the app's blue instead of near-black or
  // charcoal, which users found harsh. Contrast on white: ink 9:1, muted 5.2:1
  // (4.7:1 on the beige band), headline 6.8:1, fraction 3.3:1 (large text only).
  ink: '#2F4A6D',
  muted: '#5A6E8A',
  headline: '#2A5C9A', // big figures, e.g. the dashboard's projected profit
  fraction: '#7290BA', // the ".00" part of big figures
  disabled: '#A7B6CA',
  tooltip: '#1D4E89',
  line: '#E6E6E3',
  hover: '#F2F2F0',
  // light blue accent — used for buttons, active states and highlight cards
  blue: '#D4E6FB',
  blueHover: '#C0DAF8',
  blueSoft: '#EAF3FD',
  blueDeep: '#1D4E89', // text/icons placed on blue
  blueMid: '#6FA8EC', // charts
  blueMain: '#3A7BD5', // focus rings, links
  // kept for compatibility: secondary accent used in charts
  crimson: '#A3A39C',
  crimsonDark: '#6E6E68',
  crimsonSoft: '#F2F2F0',
  radius: { card: 14, panel: 0, pill: 999, control: 10 },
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
    primary: shades(tokens.blueMain, tokens.blueMid, tokens.blueDeep, tokens.blueSoft),
    secondary: shades(tokens.blueMain, tokens.blueMid, tokens.blueDeep, tokens.blueSoft),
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
      disabled: tokens.disabled,
    },
    divider: tokens.line,
    action: {
      hover: alpha(tokens.ink, 0.04),
      selected: tokens.blueSoft,
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 600, fontSize: '2.5rem', letterSpacing: '-0.03em' },
    h2: { fontWeight: 600, fontSize: '2rem', letterSpacing: '-0.025em' },
    h3: { fontWeight: 600, fontSize: '1.75rem', letterSpacing: '-0.02em' },
    h4: { fontWeight: 600, fontSize: '1.5rem', letterSpacing: '-0.02em' },
    h5: { fontWeight: 600, fontSize: '1.25rem', letterSpacing: '-0.01em' },
    h6: { fontWeight: 600, fontSize: '1rem' },
    subtitle2: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 500 },
  },
  shape: {
    borderRadius: 10,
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
          borderRadius: tokens.radius.control,
          padding: '8px 16px',
          fontWeight: 500,
        },
        sizeSmall: { padding: '5px 12px' },
        sizeLarge: { padding: '12px 22px' },
        containedPrimary: {
          backgroundColor: tokens.blue,
          color: tokens.blueDeep,
          '&:hover': { backgroundColor: tokens.blueHover },
        },
        containedSecondary: {
          backgroundColor: tokens.blue,
          color: tokens.blueDeep,
          '&:hover': { backgroundColor: tokens.blueHover },
        },
        outlined: {
          borderColor: tokens.line,
          backgroundColor: tokens.card,
          color: tokens.ink,
          '&:hover': { borderColor: '#D9D5D5', backgroundColor: '#FAFAFA' },
        },
        outlinedPrimary: {
          color: tokens.blueDeep,
          borderColor: tokens.blue,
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
          boxShadow: 'none',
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
          boxShadow: 'none',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 16, border: 'none' },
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
        paper: { borderRadius: 12, border: `1px solid ${tokens.line}`, boxShadow: '0 8px 24px rgba(20,20,20,0.08)' },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: { borderRadius: 8, margin: '2px 6px', fontSize: '0.9rem' },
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
          borderRadius: tokens.radius.control,
          backgroundColor: tokens.card,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: tokens.line },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#D3CFCF' },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: tokens.blueMain,
            borderWidth: 1,
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: { '&.Mui-focused': { color: tokens.blueMain } },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 500 },
        filled: ({ ownerState, theme: t }) => {
          const c = ownerState.color;
          if (!c || c === 'default') {
            return { backgroundColor: tokens.hover, color: tokens.ink };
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
          backgroundColor: tokens.band,
        },
        stickyHeader: { backgroundColor: tokens.band },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&.MuiTableRow-hover:hover': { backgroundColor: '#FAFAF8' },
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
          borderRadius: tokens.radius.control,
          border: `1px solid ${tokens.line}`,
          padding: 3,
          gap: 2,
        },
        grouped: {
          border: 'none !important',
          borderRadius: '8px !important',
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
            backgroundColor: tokens.blue,
            color: tokens.blueDeep,
          },
        },
      },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 14 } },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { backgroundColor: tokens.tooltip, borderRadius: 8, fontSize: '0.75rem' },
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
        root: { borderRadius: 999, height: 6, backgroundColor: tokens.hover },
        bar: { borderRadius: 999 },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: { borderRight: `1px solid ${tokens.line}`, backgroundColor: tokens.canvas },
      },
    },
  },
});

export default theme;
