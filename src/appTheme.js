import { createTheme } from '@mui/material/styles';

const appTheme = createTheme({
  typography: {
    fontFamily: "'Prompt', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    // Keep the app comfortably readable. Pages that use rem units now share
    // the same scale instead of relying on each component's browser default.
    htmlFontSize: 18,
    fontSize: 16,
    body1: {
      fontSize: '1rem',
      lineHeight: 1.55,
    },
    body2: {
      fontSize: '0.9rem',
      lineHeight: 1.5,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: { fontSize: '18px' },
        body: { fontSize: '1rem' },
      },
    },
    MuiDialog: {
      styleOverrides: {
        root: {
          // Confirmation dialogs are portalled outside their page panels.
          // Scope their readable text scale here without resizing detail/history dialogs.
          '&[data-confirmation-dialog="true"]': {
            '& .MuiDialogTitle-root': {
              fontSize: '1.3rem',
              lineHeight: 1.4,
              overflowWrap: 'anywhere',
            },
            '& .MuiDialogTitle-root .MuiTypography-root': {
              fontSize: '0.95rem',
              lineHeight: 1.5,
              overflowWrap: 'anywhere',
            },
            '& .MuiDialogTitle-root .MuiTypography-root:first-of-type': {
              fontSize: '1.3rem',
              lineHeight: 1.4,
            },
            '& .MuiDialogContent-root': {
              fontSize: '1rem',
              lineHeight: 1.65,
              overflowWrap: 'anywhere',
            },
            '& .MuiDialogContent-root .MuiTypography-root': {
              fontSize: '1rem',
              lineHeight: 1.65,
            },
            '& .MuiDialogContent-root .MuiTypography-body2': {
              fontSize: '0.95rem',
            },
            '& .MuiDialogContent-root .MuiBox-root': {
              fontSize: 'inherit',
              lineHeight: 'inherit',
            },
            '& .MuiDialogContent-root .MuiAlert-message': {
              fontSize: '1rem',
              lineHeight: 1.65,
            },
            '& .MuiDialogContent-root .MuiButton-root, & .MuiDialogActions-root .MuiButton-root': {
              fontSize: '0.95rem',
              lineHeight: 1.4,
              minHeight: 42,
              maxWidth: '100%',
              whiteSpace: 'normal',
              padding: '8px 16px',
            },
            '& .MuiDialogActions-root': {
              gap: '8px',
              flexWrap: 'wrap',
            },
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          fontSize: '0.95rem',
          fontWeight: 600,
          lineHeight: 1.35,
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        input: { fontSize: '1rem' },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          fontSize: '0.95rem',
          lineHeight: 1.5,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        label: { fontSize: '0.9rem' },
      },
    },
  },
});

export default appTheme;
