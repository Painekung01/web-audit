import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Paper from '@mui/material/Paper';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import TablePagination from '@mui/material/TablePagination';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import DesktopWindowsOutlinedIcon from '@mui/icons-material/DesktopWindowsOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import HistoryIcon from '@mui/icons-material/History';
import SearchIcon from '@mui/icons-material/Search';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import {
  approveHardwarePendingReport,
  deleteHardwareHistory,
  getHardwareChangeHistory,
  getHardwareChangeHistoryByComputer,
  getHardwarePendingReports,
} from '../services/hardwareReportService';
import { formatDatabaseDateTime } from '../utilities/dateTime';

const REPORT_COPY = {
  ram: {
    title: 'RAM Report',
    shortName: 'RAM',
    historyTab: 'ประวัติการเปลี่ยนแรม',
  },
  storage: {
    title: 'Storages Report',
    shortName: 'Storages',
    historyTab: 'ประวัติการเปลี่ยน Storages',
  },
};

function formatDateTime(value) {
  return formatDatabaseDateTime(value);
}

function hardwareValue(hardware) {
  if (!hardware) return 'ถอดออก';
  return `${hardware.value} ${hardware.unit || 'GB'}`;
}

function groupReportsBySlot(reports) {
  const groups = new Map();

  reports.forEach((report) => {
    const slotNumber = report.oldHardware?.slotNumber ?? report.newHardware?.slotNumber ?? '-';
    const key = String(slotNumber);
    const group = groups.get(key) || { slotNumber, reports: [] };
    group.reports.push(report);
    groups.set(key, group);
  });

  return [...groups.values()].sort((a, b) => {
    const slotA = Number(a.slotNumber);
    const slotB = Number(b.slotNumber);
    if (Number.isFinite(slotA) && Number.isFinite(slotB)) return slotA - slotB;
    return String(a.slotNumber).localeCompare(String(b.slotNumber));
  });
}

function searchableText(...values) {
  return values.filter(Boolean).join(' ').toLocaleLowerCase();
}

function MetricCard({ icon, label, value, detail, tone }) {
  const palette = tone === 'warning'
    ? { background: '#FFF7ED', icon: '#EA580C', value: '#9A3412' }
    : { background: '#EFF8FF', icon: '#027BF0', value: '#0F3B75' };

  return (
    <Paper
      elevation={0}
      sx={{
        flex: 1,
        minWidth: 220,
        p: 2,
        border: '1px solid #DCEAF8',
        borderRadius: 2.5,
        backgroundColor: '#FFFFFF',
      }}
    >
      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
        <Box
          sx={{
            width: 38,
            height: 38,
            display: 'grid',
            placeItems: 'center',
            borderRadius: 1.5,
            backgroundColor: palette.background,
            color: palette.icon,
          }}
        >
          {icon}
        </Box>
        <Typography variant="body2" color="text.secondary">{label}</Typography>
      </Stack>
      <Typography sx={{ color: palette.value, fontSize: '1.65rem', fontWeight: 800, lineHeight: 1.15, mt: 1.15 }}>
        {value}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.7 }}>{detail}</Typography>
    </Paper>
  );
}

MetricCard.propTypes = {
  icon: PropTypes.node.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.number.isRequired,
  detail: PropTypes.string.isRequired,
  tone: PropTypes.oneOf(['default', 'warning']),
};

function HardwareChangeValue({ oldHardware, newHardware }) {
  const valueStyle = { component: 'span', sx: { fontWeight: 800 } };

  if (!oldHardware) {
    return (
      <Box {...valueStyle} sx={{ ...valueStyle.sx, color: '#087443' }}>
        เพิ่ม {hardwareValue(newHardware)}
      </Box>
    );
  }

  if (!newHardware) {
    return (
      <Box {...valueStyle} sx={{ ...valueStyle.sx, color: '#B42318' }}>
        ถอด {hardwareValue(oldHardware)} ออก
      </Box>
    );
  }

  return (
    <>
      <Box component="span" sx={{ color: '#163963', fontWeight: 800 }}>เปลี่ยนจาก </Box>
      <Box {...valueStyle} sx={{ ...valueStyle.sx, color: '#B42318' }}>
        {hardwareValue(oldHardware)}
      </Box>
      <Box component="span" sx={{ color: '#163963', fontWeight: 800, px: 0.5 }}> เป็น </Box>
      <Box {...valueStyle} sx={{ ...valueStyle.sx, color: '#087443' }}>
        {hardwareValue(newHardware)}
      </Box>
    </>
  );
}

HardwareChangeValue.propTypes = {
  oldHardware: PropTypes.shape({
    value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    unit: PropTypes.string,
  }),
  newHardware: PropTypes.shape({
    value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    unit: PropTypes.string,
  }),
};

function HardwareReports({ reportType }) {
  const copy = REPORT_COPY[reportType];
  const usesHardwareListLayout = reportType === 'ram' || reportType === 'storage';
  const [view, setView] = useState('pending');
  const [pendingReports, setPendingReports] = useState([]);
  const [historyComputers, setHistoryComputers] = useState([]);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [historyPage, setHistoryPage] = useState(0);
  const [historyRowsPerPage, setHistoryRowsPerPage] = useState(10);
  const [historyPopup, setHistoryPopup] = useState(null);
  const [isLoadingPending, setIsLoadingPending] = useState(true);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isLoadingHistoryPopup, setIsLoadingHistoryPopup] = useState(false);
  const [isLoadingMoreHistoryPopup, setIsLoadingMoreHistoryPopup] = useState(false);
  const [resolvingAuditId, setResolvingAuditId] = useState(null);
  const [approvalTarget, setApprovalTarget] = useState(null);
  const [historyDeleteTarget, setHistoryDeleteTarget] = useState(null);
  const [isDeletingHistory, setIsDeletingHistory] = useState(false);
  const [historyDeleteError, setHistoryDeleteError] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const historyPopupScrollRef = useRef(null);
  const historyPopupLoadMoreRef = useRef(null);
  const historyPopupRequestInFlightRef = useRef(false);

  const loadPending = useCallback(async (signal) => {
    setIsLoadingPending(true);
    setError('');
    try {
      const reports = await getHardwarePendingReports(reportType, { signal });
      setPendingReports(Array.isArray(reports) ? reports : []);
    } catch (requestError) {
      if (requestError.name !== 'AbortError') {
        setError(requestError.message || 'ไม่สามารถโหลดรายการที่ต้องตรวจสอบได้');
      }
    } finally {
      if (!signal?.aborted) setIsLoadingPending(false);
    }
  }, [reportType]);

  const loadHistory = useCallback(async ({
    requestedPage = 0,
    requestedRowsPerPage = 10,
    searchText = '',
    signal,
  } = {}) => {
    setIsLoadingHistory(true);
    setError('');

    try {
      const result = await getHardwareChangeHistory(reportType, {
        limit: requestedRowsPerPage,
        offset: requestedPage * requestedRowsPerPage,
        search: searchText,
        signal,
      });
      const computers = Array.isArray(result?.items) ? result.items : [];
      setHistoryComputers(computers);
      setHistoryTotal(Number(result?.total) || 0);
    } catch (requestError) {
      if (requestError.name !== 'AbortError') {
        setError(requestError.message || 'ไม่สามารถโหลดประวัติการเปลี่ยนแปลงได้');
      }
    } finally {
      if (!signal?.aborted) setIsLoadingHistory(false);
    }
  }, [reportType]);

  const loadHistoryPopup = useCallback(async ({ computer, offset = 0, append = false }) => {
    if (append && historyPopupRequestInFlightRef.current) return;
    historyPopupRequestInFlightRef.current = true;

    if (append) {
      setIsLoadingMoreHistoryPopup(true);
    } else {
      setIsLoadingHistoryPopup(true);
      setError('');
    }

    try {
      const history = await getHardwareChangeHistoryByComputer(reportType, computer.computerId, {
        limit: 12,
        offset,
      });
      const changes = Array.isArray(history.changes) ? history.changes : [];

      setHistoryPopup((current) => {
        if (!current || current.reportType !== reportType
          || current.computer.computerId !== computer.computerId) return current;

        return {
          reportType,
          computer: history.computer || computer,
          changes: append ? [...(current.changes || []), ...changes] : changes,
          canDeleteHistory: history.canDeleteHistory === true,
          hasMore: Boolean(history.hasMore),
          nextOffset: history.nextOffset ?? offset + changes.length,
        };
      });
    } catch (requestError) {
      setError(requestError.message || 'ไม่สามารถโหลดรายละเอียดประวัติได้');
    } finally {
      if (append) {
        setIsLoadingMoreHistoryPopup(false);
      } else {
        setIsLoadingHistoryPopup(false);
      }
      historyPopupRequestInFlightRef.current = false;
    }
  }, [reportType]);

  useEffect(() => {
    const controller = new AbortController();
    loadPending(controller.signal);
    return () => controller.abort();
  }, [loadPending]);

  useEffect(() => {
    if (view !== 'history') return undefined;
    const controller = new AbortController();
    loadHistory({
      requestedPage: historyPage,
      requestedRowsPerPage: historyRowsPerPage,
      searchText: search,
      signal: controller.signal,
    });
    return () => controller.abort();
  }, [historyPage, historyRowsPerPage, loadHistory, search, view]);

  useEffect(() => {
    if (!historyPopup?.hasMore || historyPopup.reportType !== reportType
      || isLoadingHistoryPopup || isLoadingMoreHistoryPopup
      || historyDeleteTarget || isDeletingHistory) return undefined;

    const target = historyPopupLoadMoreRef.current;
    const scrollRoot = historyPopupScrollRef.current;
    if (!target || !scrollRoot) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        loadHistoryPopup({
          computer: historyPopup.computer,
          offset: historyPopup.nextOffset,
          append: true,
        });
      }
    }, { root: scrollRoot, rootMargin: '0px' });

    observer.observe(target);
    return () => observer.disconnect();
  }, [historyPopup, isLoadingHistoryPopup, isLoadingMoreHistoryPopup,
    historyDeleteTarget, isDeletingHistory, loadHistoryPopup, reportType]);

  const normalizedSearch = search.trim().toLocaleLowerCase();
  const pendingGroups = useMemo(() => {
    const groups = new Map();

    pendingReports.forEach((report) => {
      const key = report.computerId || report.serialNo;
      const group = groups.get(key) || {
        computerId: report.computerId,
        computerName: report.computerName,
        serialNo: report.serialNo,
        currentTotal: report.currentTotal || null,
        reports: [],
      };
      if (!group.currentTotal && report.currentTotal) {
        group.currentTotal = report.currentTotal;
      }
      group.reports.push(report);
      groups.set(key, group);
    });

    return [...groups.values()].map((group) => ({
      ...group,
      slotGroups: groupReportsBySlot(group.reports),
    }));
  }, [pendingReports]);
  const visiblePending = useMemo(() => pendingGroups.filter((group) => (
    !normalizedSearch || searchableText(
      group.computerName,
      group.serialNo,
      ...group.reports.flatMap((report) => [report.oldHardware?.detail, report.newHardware?.detail]),
    ).includes(normalizedSearch)
  )), [normalizedSearch, pendingGroups]);
  const visibleHistory = historyComputers;
  const isPendingView = view === 'pending';
  const rows = isPendingView ? visiblePending : visibleHistory;
  const pagedRows = useMemo(
    () => (isPendingView ? rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage) : rows),
    [isPendingView, page, rows, rowsPerPage],
  );
  const affectedComputerCount = pendingGroups.length;

  useEffect(() => {
    setPage(0);
  }, [normalizedSearch, view]);

  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(rows.length / rowsPerPage) - 1);
    if (page > maxPage) setPage(maxPage);
  }, [page, rows.length, rowsPerPage]);

  const handleApprove = async (auditId) => {
    setResolvingAuditId(auditId);
    setError('');
    try {
      await approveHardwarePendingReport(reportType, auditId);
      setPendingReports((current) => current.filter((report) => report.auditId !== auditId));
      globalThis.dispatchEvent(new Event('hardware-status-changed'));
      setApprovalTarget(null);
      setNotice('ลบรายการออกจากคิวตรวจสอบแล้ว');
    } catch (requestError) {
      setError(requestError.message || 'ไม่สามารถลบรายการออกจากคิวตรวจสอบได้');
    } finally {
      setResolvingAuditId(null);
    }
  };

  const openHistoryPopup = async (computer) => {
    setHistoryPopup({ reportType, computer, changes: [], canDeleteHistory: false, hasMore: false, nextOffset: 0 });
    loadHistoryPopup({ computer });
  };

  const handleDeleteHistory = async () => {
    if (!historyDeleteTarget || isDeletingHistory) return;
    const { computerId, change } = historyDeleteTarget;
    if (change.isActive || historyDeleteTarget.reportType !== reportType
      || !historyPopup?.canDeleteHistory) return;

    setIsDeletingHistory(true);
    setHistoryDeleteError('');
    try {
      await deleteHardwareHistory(reportType, computerId, change.hardwareId);
      setHistoryPopup((current) => {
        if (!current || current.reportType !== reportType || current.computer.computerId !== computerId) return current;
        const changes = current.changes.filter((item) => item.hardwareId !== change.hardwareId);
        return {
          ...current,
          changes,
          nextOffset: Math.max(0, current.nextOffset - (current.changes.length - changes.length)),
        };
      });
      setHistoryDeleteTarget(null);
      setNotice('ลบประวัติออกจากฐานข้อมูลแล้ว');
      globalThis.dispatchEvent(new Event('hardware-status-changed'));
      await loadPending();
    } catch (requestError) {
      setHistoryDeleteError(requestError.message || 'ไม่สามารถลบประวัติได้');
    } finally {
      setIsDeletingHistory(false);
    }
  };

  const switchView = (nextView) => {
    setView(nextView);
    setSearch('');
    if (nextView === 'history') setHistoryPage(0);
  };

  if (!copy) return null;

  const isLoading = isPendingView ? isLoadingPending : isLoadingHistory;

  return (
    <Box sx={{ maxWidth: 1360, mx: 'auto' }}>
      <Box sx={{ mb: 2.5 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, color: '#112B55', fontSize: { xs: '1.7rem', md: '2rem' } }}>
          {copy.title}
        </Typography>
        <Typography color="text.secondary">รายการตรวจสอบและประวัติการเปลี่ยน{copy.shortName}</Typography>
      </Box>

      <Paper elevation={0} sx={{ p: 0.75, mb: 2.5, border: '1px solid #DCEAF8', borderRadius: 2.5 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={0.5}>
          <Button
            startIcon={<WarningAmberOutlinedIcon />}
            onClick={() => switchView('pending')}
            sx={{
              justifyContent: 'flex-start',
              px: 1.5,
              color: isPendingView ? '#0563C1' : '#36577E',
              backgroundColor: isPendingView ? '#EEF7FF' : 'transparent',
              fontWeight: isPendingView ? 700 : 500,
              textTransform: 'none',
            }}
          >
            รายการที่ต้องตรวจสอบ {pendingReports.length > 0 ? `(${pendingReports.length})` : ''}
          </Button>
          <Button
            startIcon={<HistoryIcon />}
            onClick={() => switchView('history')}
            sx={{
              justifyContent: 'flex-start',
              px: 1.5,
              color: !isPendingView ? '#0563C1' : '#36577E',
              backgroundColor: !isPendingView ? '#EEF7FF' : 'transparent',
              fontWeight: !isPendingView ? 700 : 500,
              textTransform: 'none',
            }}
          >
            {copy.historyTab}
          </Button>
        </Stack>
      </Paper>

      {isPendingView && (
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 2.5 }}>
          <MetricCard
            icon={<WarningAmberOutlinedIcon fontSize="small" />}
            label="รายการที่ต้องดำเนินการ"
            value={pendingReports.length}
            detail="รอตรวจสอบ"
            tone="warning"
          />
          <MetricCard
            icon={<CheckCircleIcon fontSize="small" />}
            label="เครื่องที่ได้รับผลกระทบ"
            value={affectedComputerCount}
            detail="จากรายการที่ต้องตรวจสอบ"
          />
        </Stack>
      )}

      <Paper elevation={0} sx={{ border: '1px solid #DCEAF8', borderRadius: 2.5, overflow: 'hidden' }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          gap={1.5}
          sx={{ alignItems: { xs: 'stretch', sm: 'center' }, justifyContent: 'space-between', p: 2, pb: 1.5 }}
        >
          <Box>
            <Typography sx={{ color: '#163963', fontWeight: 800 }}>
              {isPendingView
                ? (usesHardwareListLayout ? `รายการ ${copy.shortName} ที่ต้องตรวจสอบ${pendingReports.length ? ` (${pendingReports.length})` : ''}` : `คิวรอตรวจสอบ${pendingReports.length ? ` (${pendingReports.length})` : ''}`)
                : copy.historyTab}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {isPendingView
                ? (usesHardwareListLayout ? `ตรวจสอบรายละเอียดการเปลี่ยนแปลงของ ${copy.shortName} ในแต่ละเครื่อง` : 'เมื่อลบรายการ จะนำรายการออกจาก Audit Report')
                : 'เลือกชื่อเครื่องเพื่อเปิดดูประวัติ'}
            </Typography>
          </Box>
          <TextField
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              if (!isPendingView) setHistoryPage(0);
            }}
            placeholder="ค้นหาชื่อเครื่อง หรือรหัสเครื่อง"
            size="small"
            slotProps={{ input: { startAdornment: <SearchIcon sx={{ mr: 1, color: '#6B85A5', fontSize: 19 }} /> } }}
            sx={{ width: { xs: '100%', sm: 280 } }}
          />
        </Stack>
        <Divider />
        {isLoading ? (
          <Box sx={{ minHeight: 280, display: 'grid', placeItems: 'center' }}><CircularProgress size={28} /></Box>
        ) : (
          <Box>
            {isPendingView ? (
              <Box sx={{ px: { xs: 1, sm: 2 }, py: 1.25 }}>
                {usesHardwareListLayout && (
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '42px minmax(0, 1fr) 92px', sm: '64px minmax(0, 1fr) 150px' },
                      gap: 1,
                      px: { xs: 1.25, sm: 1.75 },
                      py: 1,
                      color: '#36577E',
                      fontSize: '0.75rem',
                      fontWeight: 800,
                    }}
                  >
                    <Box>ลำดับ</Box>
                    <Box>ชื่อเครื่อง</Box>
                    <Box sx={{ textAlign: 'right' }}>Size</Box>
                  </Box>
                )}
                {pagedRows.map((group, index) => (
                  <Accordion
                    key={group.computerId || group.serialNo}
                    disableGutters
                    elevation={0}
                    sx={{
                      mb: 1,
                      border: '1px solid #E0EBF7',
                      borderRadius: '10px !important',
                      overflow: 'hidden',
                      '&:before': { display: 'none' },
                    }}
                  >
                    <AccordionSummary
                      expandIcon={<ExpandMoreIcon />}
                      sx={{
                        px: 1.75,
                        '& .MuiAccordionSummary-content': { my: 1.25, width: '100%' },
                      }}
                    >
                      {usesHardwareListLayout ? (
                        <Box
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '42px minmax(0, 1fr) 92px', sm: '64px minmax(0, 1fr) 150px' },
                            gap: 1,
                            width: '100%',
                            alignItems: 'center',
                          }}
                        >
                          <Typography sx={{ color: '#36577E', fontWeight: 700 }}>
                            {page * rowsPerPage + index + 1}
                          </Typography>
                          <Stack direction="row" spacing={1} sx={{ minWidth: 0, alignItems: 'center' }}>
                            <DesktopWindowsOutlinedIcon sx={{ color: '#163963', fontSize: 21, flexShrink: 0 }} />
                            <Typography noWrap sx={{ fontWeight: 800, color: '#183B68' }}>{group.computerName}</Typography>
                          </Stack>
                          <Typography sx={{ textAlign: 'right', color: '#163963', fontWeight: 800, whiteSpace: 'nowrap' }}>
                            {group.currentTotal ? hardwareValue(group.currentTotal) : '0 GB'}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography sx={{ fontWeight: 800, color: '#183B68' }}>{group.computerName}</Typography>
                      )}
                    </AccordionSummary>
                    <AccordionDetails sx={{ pt: 0, px: { xs: 1.25, sm: 1.75 }, pb: 1.5 }}>
                      {usesHardwareListLayout ? (
                        <Box sx={{ border: '1px solid #E2EDF8', borderRadius: 1.75, overflow: 'hidden' }}>
                          <Box
                            sx={{
                              display: 'grid',
                              gridTemplateColumns: { xs: 'minmax(0, 1fr) 78px', sm: 'minmax(0, 1fr) 100px' },
                              gap: 1,
                              px: { xs: 1.25, sm: 1.75 },
                              py: 1,
                              backgroundColor: '#F4F9FF',
                              color: '#36577E',
                              fontSize: '0.75rem',
                              fontWeight: 800,
                            }}
                          >
                            <Box>รายการเปลี่ยนแปลง</Box>
                            <Box sx={{ textAlign: 'right' }}>การดำเนินการ</Box>
                          </Box>
                          {group.slotGroups.map((slotGroup) => (
                            <Accordion
                              key={String(slotGroup.slotNumber)}
                              disableGutters
                              elevation={0}
                              defaultExpanded
                              sx={{
                                borderTop: '1px solid #EAF1F8',
                                borderRadius: '0 !important',
                                '&:before': { display: 'none' },
                              }}
                            >
                              <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                sx={{
                                  px: { xs: 1.25, sm: 1.75 },
                                  minHeight: 40,
                                  backgroundColor: '#F4F9FF',
                                  '& .MuiAccordionSummary-content': { my: 0.85 },
                                }}
                              >
                                <Typography sx={{ color: '#163963', fontWeight: 800, fontSize: '0.875rem' }}>
                                  Slot {slotGroup.slotNumber}
                                </Typography>
                              </AccordionSummary>
                              <AccordionDetails sx={{ p: 0 }}>
                                {slotGroup.reports.map((report) => (
                                  <Box
                                    key={report.auditId}
                                    sx={{
                                      display: 'grid',
                                      gridTemplateColumns: 'minmax(0, 1fr) max-content',
                                      gap: 1,
                                      px: { xs: 1.25, sm: 1.75 },
                                      py: 1.15,
                                      borderTop: '1px solid #EAF1F8',
                                      alignItems: 'center',
                                    }}
                                  >
                                    <Box>
                                      <Typography sx={{ color: '#163963', fontWeight: 700, fontSize: '0.875rem' }}>
                                        <HardwareChangeValue oldHardware={report.oldHardware} newHardware={report.newHardware} />
                                      </Typography>
                                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.2 }}>
                                        ตรวจพบเมื่อ {formatDateTime(report.detectedAt)}
                                      </Typography>
                                    </Box>
                                    <Button
                                      variant="contained"
                                      size="small"
                                      disabled={resolvingAuditId === report.auditId}
                                      onClick={() => setApprovalTarget(report)}
                                      sx={{ minWidth: 0, px: 1.25, whiteSpace: 'nowrap', textTransform: 'none' }}
                                    >
                                      {resolvingAuditId === report.auditId ? '...' : 'ลบออกจากรายการ'}
                                    </Button>
                                  </Box>
                                ))}
                              </AccordionDetails>
                            </Accordion>
                          ))}
                        </Box>
                      ) : (
                        <Stack spacing={1}>
                          {group.reports.map((report) => {
                            const slotNumber = report.oldHardware?.slotNumber ?? report.newHardware?.slotNumber ?? '-';
                            return (
                              <Paper key={report.auditId} variant="outlined" sx={{ px: 1.5, py: 1.25, borderColor: '#E2EDF8', borderRadius: 1.75 }}>
                                <Stack direction={{ xs: 'column', md: 'row' }} gap={1.25} sx={{ alignItems: { md: 'center' }, justifyContent: 'space-between' }}>
                                  <Box>
                                    <Typography sx={{ color: '#163963', fontWeight: 700 }}>
                                      Slot {slotNumber}: <HardwareChangeValue oldHardware={report.oldHardware} newHardware={report.newHardware} />
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
                                      ตรวจพบเมื่อ {formatDateTime(report.detectedAt)}
                                    </Typography>
                                  </Box>
                                  <Button
                                    variant="contained"
                                    size="small"
                                    disabled={resolvingAuditId === report.auditId}
                                    onClick={() => setApprovalTarget(report)}
                                    sx={{ minWidth: 82, flexShrink: 0, alignSelf: 'flex-end', textTransform: 'none' }}
                                  >
                                    {resolvingAuditId === report.auditId ? 'กำลังลบ' : 'ลบออกจากรายการ'}
                                  </Button>
                                </Stack>
                              </Paper>
                            );
                          })}
                        </Stack>
                      )}
                    </AccordionDetails>
                  </Accordion>
                ))}
                {pagedRows.length === 0 && (
                  <Typography align="center" color="text.secondary" sx={{ py: 6 }}>
                    ไม่พบรายการที่ต้องตรวจสอบ
                  </Typography>
                )}
              </Box>
            ) : (
              <Box sx={{ px: { xs: 1, sm: 2 }, py: 1.25 }}>
                <Stack spacing={1}>
                  {visibleHistory.map((computer) => (
                    <Button
                      key={computer.computerId}
                      fullWidth
                      onClick={() => openHistoryPopup(computer)}
                      sx={{
                        justifyContent: 'space-between',
                        px: 1.75,
                        py: 1.4,
                        border: '1px solid #E0EBF7',
                        borderRadius: 1.75,
                        color: '#183B68',
                        textAlign: 'left',
                        textTransform: 'none',
                      }}
                    >
                      <Typography sx={{ fontWeight: 800 }}>{computer.computerName}</Typography>
                    </Button>
                  ))}
                </Stack>
                {visibleHistory.length === 0 && (
                  <Typography align="center" color="text.secondary" sx={{ py: 6 }}>
                    ไม่พบประวัติการเปลี่ยนแปลง
                  </Typography>
                )}
              </Box>
            )}
          </Box>
        )}
        {!isLoading && (
          <TablePagination
            component="div"
            count={isPendingView ? rows.length : historyTotal}
            page={isPendingView ? page : historyPage}
            showFirstButton
            showLastButton
            onPageChange={(_, nextPage) => {
              if (isPendingView) {
                setPage(nextPage);
              } else {
                setHistoryPage(nextPage);
              }
            }}
            rowsPerPage={isPendingView ? rowsPerPage : historyRowsPerPage}
            onRowsPerPageChange={(event) => {
              const nextRowsPerPage = Number(event.target.value);
              if (isPendingView) {
                setRowsPerPage(nextRowsPerPage);
                setPage(0);
              } else {
                setHistoryRowsPerPage(nextRowsPerPage);
                setHistoryPage(0);
              }
            }}
            rowsPerPageOptions={isPendingView ? [5, 10, 25] : [10, 25, 50, 100]}
            labelRowsPerPage="แสดงต่อหน้า:"
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} จาก ${count}`}
          />
        )}
      </Paper>
      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      <Snackbar open={Boolean(notice)} autoHideDuration={4000} onClose={() => setNotice('')}>
        <Alert severity="success" variant="filled" onClose={() => setNotice('')}>{notice}</Alert>
      </Snackbar>
      <Dialog
        data-confirmation-dialog="true"
        open={Boolean(approvalTarget)}
        onClose={() => {
          if (resolvingAuditId === null) setApprovalTarget(null);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ pb: 1, fontWeight: 800 }}>ยืนยันการลบออกจากรายการ</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 1.5 }}>
            ต้องการลบรายการตรวจสอบนี้ออกจาก Audit Report ใช่ไหม
          </Typography>
          {approvalTarget && (
            <Paper variant="outlined" sx={{ px: 1.5, py: 1.25, mb: 1.5, borderColor: '#DCEAF8', backgroundColor: '#F8FBFF' }}>
              <Typography sx={{ color: '#163963', fontWeight: 700 }}>
                Slot {approvalTarget.oldHardware?.slotNumber ?? approvalTarget.newHardware?.slotNumber ?? '-'}:{' '}
                <HardwareChangeValue oldHardware={approvalTarget.oldHardware} newHardware={approvalTarget.newHardware} />
              </Typography>
            </Paper>
          )}
          <Alert severity="warning" sx={{ alignItems: 'flex-start' }}>
            เมื่อยืนยัน รายการ Audit นี้จะถูกลบออกจากคิวตรวจสอบ ส่วนประวัติการเปลี่ยนแปลง STORAGES ยังคงอยู่
          </Alert>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, pt: 0, gap: 1 }}>
          <Button onClick={() => setApprovalTarget(null)} disabled={resolvingAuditId !== null} sx={{ textTransform: 'none' }}>
            ยกเลิก
          </Button>
          <Button
            variant="contained"
            onClick={() => handleApprove(approvalTarget.auditId)}
            disabled={resolvingAuditId !== null}
            sx={{ textTransform: 'none' }}
          >
            {resolvingAuditId !== null ? 'กำลังลบ' : 'ยืนยันลบออกจากรายการ'}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={Boolean(historyPopup) && historyPopup.reportType === reportType}
        onClose={() => {
          if (!historyDeleteTarget && !isDeletingHistory) setHistoryPopup(null);
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          ประวัติ {copy.shortName}: {historyPopup?.computer?.computerName || '-'}
        </DialogTitle>
        <DialogContent dividers sx={{ p: 2, overflow: 'hidden' }}>
          {!isLoadingHistoryPopup && historyPopup && !historyPopup.canDeleteHistory && (
            <Alert severity="warning" sx={{ mb: 1.5 }}>
              ยังลบประวัติ {copy.shortName} ของเครื่องนี้ไม่ได้ กรุณาเคลียร์รายการ Audit ฮาร์ดแวร์ที่ค้างอยู่ของเครื่องนี้ก่อน
            </Alert>
          )}
          {isLoadingHistoryPopup ? (
            <Box sx={{ minHeight: 180, display: 'grid', placeItems: 'center' }}><CircularProgress size={28} /></Box>
          ) : (
            <Box ref={historyPopupScrollRef} sx={{ maxHeight: '58vh', overflowY: 'auto', pr: 0.5 }}>
              <Stack spacing={1}>
                {(historyPopup?.changes || []).map((change, index) => (
                  <Paper key={change.hardwareId ?? `${change.changedAt}-${index}`} variant="outlined" sx={{ px: 1.5, py: 1.25, borderColor: '#E2EDF8', borderRadius: 1.75 }}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} gap={0.75} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
                      <Box>
                        <Typography sx={{ color: '#163963', fontWeight: 700 }}>
                          Slot {change.hardware?.slotNumber ?? '-'}: {hardwareValue(change.hardware)}
                        </Typography>
                        {change.hardware?.detail && (
                          <Typography variant="caption" color="text.secondary">
                            {change.hardware.detail}
                          </Typography>
                        )}
                      </Box>
                      <Stack spacing={0.5} sx={{ alignItems: { sm: 'flex-end' } }}>
                        <Box
                          component="span"
                          sx={{
                            px: 1,
                            py: 0.25,
                            borderRadius: 10,
                            fontSize: '0.7rem',
                            fontWeight: 800,
                            color: change.isActive ? '#087443' : '#667085',
                            backgroundColor: change.isActive ? '#ECFDF3' : '#F2F4F7',
                          }}
                        >
                          {change.isActive ? 'ใช้งานอยู่' : 'ประวัติ'}
                        </Box>
                        <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                          {formatDateTime(change.changedAt)}
                        </Typography>
                        {!change.isActive && change.hardwareId && (
                          <Button
                            color="error"
                            size="small"
                            startIcon={<DeleteOutlineIcon />}
                            disabled={isDeletingHistory || isLoadingMoreHistoryPopup || !historyPopup.canDeleteHistory}
                            onClick={() => {
                              setHistoryDeleteError('');
                              setHistoryDeleteTarget({ reportType, computerId: historyPopup.computer.computerId, change });
                            }}
                            sx={{ fontSize: '0.95rem', px: 1.25, py: 0.5, textTransform: 'none' }}
                          >
                            ลบประวัติ
                          </Button>
                        )}
                      </Stack>
                    </Stack>
                  </Paper>
                ))}
                {historyPopup?.changes && historyPopup.changes.length === 0 && (
                  <Typography align="center" color="text.secondary" sx={{ py: 3 }}>
                    ไม่พบประวัติการเปลี่ยนแปลง
                  </Typography>
                )}
                {historyPopup?.hasMore && (
                  <Box ref={historyPopupLoadMoreRef} sx={{ py: 1.5, display: 'grid', placeItems: 'center' }}>
                    {isLoadingMoreHistoryPopup ? (
                      <CircularProgress size={22} />
                    ) : (
                      <Typography variant="caption" color="text.secondary">เลื่อนลงเพื่อโหลดเพิ่ม</Typography>
                    )}
                  </Box>
                )}
              </Stack>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 1.5 }}>
          <Button onClick={() => setHistoryPopup(null)} disabled={Boolean(historyDeleteTarget) || isDeletingHistory} sx={{ textTransform: 'none' }}>ปิด</Button>
        </DialogActions>
      </Dialog>
      <Dialog
        data-confirmation-dialog="true"
        open={Boolean(historyDeleteTarget) && historyDeleteTarget.reportType === reportType}
        onClose={() => {
          if (!isDeletingHistory) setHistoryDeleteTarget(null);
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>ยืนยันการลบประวัติ {copy.shortName}</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 1.5 }}>
            ต้องการลบประวัติรายการนี้ของเครื่อง {historyPopup?.computer?.computerName || '-'} ใช่ไหม?
          </Typography>
          {historyDeleteTarget && (
            <Paper variant="outlined" sx={{ p: 1.5, mb: 1.5 }}>
              <Typography sx={{ fontWeight: 700 }}>
                Slot {historyDeleteTarget.change.hardware?.slotNumber ?? '-'}: {hardwareValue(historyDeleteTarget.change.hardware)}
              </Typography>
              <Typography>{historyDeleteTarget.change.hardware?.detail}</Typography>
              <Typography>{formatDateTime(historyDeleteTarget.change.changedAt)}</Typography>
            </Paper>
          )}
          <Alert severity="warning">
            รายการนี้จะถูกลบออกจากตาราง {reportType === 'ram' ? 'Rams' : 'Storages'} ถาวร ไม่สามารถกู้คืนผ่านหน้าจอนี้ได้
            {' '}ก่อนลบประวัติ {copy.shortName} ระบบจะตรวจซ้ำว่าไม่มีรายการ Audit ฮาร์ดแวร์ของเครื่องนี้ค้างอยู่ ไม่เกี่ยวกับเครื่องอื่นหรือ Audit โปรแกรม
            {' '}ข้อมูล Audit จะไม่ถูกลบ และระบบจะไม่เหลือข้อมูล slot เดิมจากแถวประวัติที่ลบนี้
          </Alert>
          {historyDeleteError && <Alert severity="error" sx={{ mt: 1.5 }}>{historyDeleteError}</Alert>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button onClick={() => setHistoryDeleteTarget(null)} disabled={isDeletingHistory}>ยกเลิก</Button>
          <Button color="error" variant="contained" onClick={handleDeleteHistory} disabled={isDeletingHistory}>
            {isDeletingHistory ? 'กำลังลบ' : 'ยืนยันลบประวัติ'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

HardwareReports.propTypes = {
  reportType: PropTypes.oneOf(['ram', 'storage']).isRequired,
};

export default HardwareReports;
