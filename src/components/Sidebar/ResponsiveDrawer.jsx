import * as React from 'react';
import PropTypes from 'prop-types';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import CssBaseline from '@mui/material/CssBaseline';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import DeveloperBoardIcon from '@mui/icons-material/DeveloperBoard';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuIcon from '@mui/icons-material/Menu';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import AppsOutageIcon from '@mui/icons-material/AppsOutage';
import MemoryIcon from '@mui/icons-material/Memory';
import StorageIcon from '@mui/icons-material/Storage';

import CheckCircleIcon from '@mui/icons-material/CheckCircle';

import Computers from '../Computer/Computers';
import Agent from '../../pages/Agents';
import ProgramsReports from '../../pages/ProgramsReports';
import HardwareReports from '../../pages/HardwareReports';
import { getProgramAuditPage } from '../../services/auditService';
import { getHardwarePendingCounts } from '../../services/hardwareReportService';

const drawerWidth = 290;

const menuItems = [
  { text: 'Hardware Record', path: '/hw-reports', icon: <DeveloperBoardIcon /> },
  { text: 'Agent Active', path: '/agent-reports', icon: <CheckCircleIcon /> },
  { text: 'Programs Reports', path: '/app-report', icon: <AppsOutageIcon /> },
  { text: 'RAM Reports', path: '/ram-report', icon: <MemoryIcon /> },
  { text: 'Storages Reports', path: '/ssd-report', icon: <StorageIcon /> },
];

function ResponsiveDrawer(props) {
  const { window } = props;
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [isClosing, setIsClosing] = React.useState(false);
  const [todayProgramsCount, setTodayProgramsCount] = React.useState(0);
  const [hardwareComputerCounts, setHardwareComputerCounts] = React.useState({ ram: 0, storage: 0 });

  React.useEffect(() => {
    const controller = new AbortController();
    let programRun = 0;
    let hardwareRun = 0;
    async function loadPrograms() {
      if (document.hidden) return;
      const run = ++programRun;
      try {
        const data = await getProgramAuditPage({ signal: controller.signal });
        if (!controller.signal.aborted && run === programRun) setTodayProgramsCount(Number(data.todayTotal) || 0);
      } catch (error) {
        if (error.name !== 'AbortError' && !controller.signal.aborted && run === programRun) setTodayProgramsCount(0);
      }
    }
    async function loadHardware() {
      if (document.hidden) return;
      const run = ++hardwareRun;
      try {
        const counts = await getHardwarePendingCounts({ signal: controller.signal });
        if (!controller.signal.aborted && run === hardwareRun) setHardwareComputerCounts(counts);
      } catch (error) {
        if (error.name !== 'AbortError' && !controller.signal.aborted && run === hardwareRun) setHardwareComputerCounts({ ram: 0, storage: 0 });
      }
    }
    const refreshVisible = () => { if (!document.hidden) { loadPrograms(); loadHardware(); } };
    refreshVisible();
    const timer = globalThis.setInterval(refreshVisible, 5 * 60 * 1000);
    globalThis.addEventListener('program-status-changed', loadPrograms);
    globalThis.addEventListener('hardware-status-changed', loadHardware);
    globalThis.addEventListener('focus', refreshVisible);
    document.addEventListener('visibilitychange', refreshVisible);
    return () => {
      controller.abort();
      globalThis.clearInterval(timer);
      globalThis.removeEventListener('program-status-changed', loadPrograms);
      globalThis.removeEventListener('hardware-status-changed', loadHardware);
      globalThis.removeEventListener('focus', refreshVisible);
      document.removeEventListener('visibilitychange', refreshVisible);
    };
  }, []);

  const handleDrawerClose = () => {
    setIsClosing(true);
    setMobileOpen(false);
  };

  const handleDrawerTransitionEnd = () => {
    setIsClosing(false);
  };

  const handleDrawerToggle = () => {
    if (!isClosing) {
      setMobileOpen(!mobileOpen);
    }
  };

  const drawer = (
    <div>
      <Toolbar disableGutters sx={{ padding: '10px', display: 'flex' }}>
        <Box
          component="img"
          src="/images/logo.png"
          alt="Logo"
          sx={{ height: 40, width: 'auto' }}
        />
      </Toolbar>
      <Divider />
      <List sx={{ px: 1, py: 1 }}>
        {menuItems.map((item) => {
          const isSelected = location.pathname === item.path;
          const hardwareReportType = item.path === '/ram-report' ? 'ram' : item.path === '/ssd-report' ? 'storage' : null;
          const badgeCount = hardwareReportType ? hardwareComputerCounts[hardwareReportType]
            : item.path === '/app-report' ? todayProgramsCount : 0;
          const badgeLabel = hardwareReportType
            ? `${item.text} มี ${badgeCount} เครื่องที่รอตรวจสอบ`
            : `โปรแกรมที่พบวันนี้ ${badgeCount} รายการ`;
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={Link}
                to={item.path}
                selected={isSelected}
                onClick={() => {
                  if (mobileOpen) handleDrawerClose(); 
                }}
                sx={{
                  borderRadius: '8px',
                  minHeight: 52,
                  px: 1.25,
                  color: isSelected ? '#ffffff' : 'text.primary',
                  '&.Mui-selected': {
                    backgroundColor: '#027BF0',
                    color: '#ffffff',
                    '&:hover': {
                      backgroundColor: '#0262c2',
                    },
                  },
                  '&:hover': {
                    backgroundColor: isSelected ? '#0262c2' : 'rgba(2, 123, 240, 0.08)',
                  },
                }}
              >
                <ListItemIcon sx={{ color: isSelected ? '#ffffff' : 'inherit', minWidth: 46 }}>
                  {item.icon}
                </ListItemIcon>
                <Box sx={{ display: 'flex', flex: 1, alignItems: 'center', minWidth: 0, gap: 1 }}>
                  <ListItemText
                    primary={item.text}
                    slotProps={{
                      primary: {
                        sx: {
                          fontWeight: isSelected ? 700 : 500,
                          fontSize: '1.1rem',
                          lineHeight: 1.3,
                        },
                        noWrap: true,
                      },
                    }}
                  />
                  {badgeCount > 0 && (
                    <Box
                      aria-label={badgeLabel}
                      title={badgeLabel}
                      sx={{
                        display: 'grid',
                        placeItems: 'center',
                        flex: '0 0 auto',
                        minWidth: 24,
                        height: 24,
                        px: 0.75,
                        borderRadius: '999px',
                        bgcolor: '#d32f2f',
                        color: '#fff',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        lineHeight: 1,
                      }}
                    >
                      {!hardwareReportType && badgeCount > 99 ? '99+' : badgeCount}
                    </Box>
                  )}
                </Box>
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </div>
  );

  // Remove this const when copying and pasting into your project.
  const container = window !== undefined ? () => window().document.body : undefined;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F8FAFC' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          backgroundColor: "#027BF0"
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div">
            Audit Reports
          </Typography>
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
        aria-label="mailbox folders"
      >
        {/* The implementation can be swapped with js to avoid SEO duplication of links. */}
        <Drawer
          container={container}
          variant="temporary"
          open={mobileOpen}
          onTransitionEnd={handleDrawerTransitionEnd}
          onClose={handleDrawerClose}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          slotProps={{
            root: {
              keepMounted: true, // Better open performance on mobile.
            },
          }}
        >
          
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          p: { xs: 2, sm: 3 },
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          backgroundColor: '#F8FAFC',
          minHeight: '100vh',
          boxSizing: 'border-box'
        }}
      >
        <Toolbar />

        <Routes>

          <Route path="/" element={<Navigate to="/hw-reports" replace />} />
          <Route path="/hw-reports" element={<Computers />} />
          <Route path="/agent" element={<Navigate to="/agent-reports" replace />} />
          <Route path="/agent-reports" element={<Agent />} /> 
          <Route path="/app-report" element={<ProgramsReports />} /> 
           <Route path="/ram-report" element={<HardwareReports reportType="ram" />} />
           <Route path="/ssd-report" element={<HardwareReports reportType="storage" />} />
        </Routes>
      
      </Box>
    </Box>
  );
}

ResponsiveDrawer.propTypes = {
  /**
   * Injected by the documentation to work in an iframe.
   * Remove this when copying and pasting into your project.
   */
  window: PropTypes.func,
};

export default ResponsiveDrawer;
