import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import CloseIcon from "@mui/icons-material/Close";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import SystemUpdateAltIcon from "@mui/icons-material/SystemUpdateAlt";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import CustomizedInputBase from "../components/CustomizedInputBase";
import PageTitle from "../components/PageTitle";
import {
  getAgentStatuses,
  getAgentStatusTotals,
  getAgentWaitingForRestart,
  getAgentWaitingForUpdate,
} from "../services/agentService";
import { getDepartments } from "../services/departmentService";
import { formatThaiDateTime } from "../utilities/dateTime";

const STATUS_ITEMS = [
  { key: "active_total", label: "Active ปกติ", color: "#2e7d32" },
  { key: "warning_total", label: "ไม่ได้ Active 4–6 วัน", color: "#f9a825" },
  { key: "audit_total", label: "ไม่ได้ Active 7 วันขึ้นไป", color: "#e53935" },
  { key: "pending_restart_total", label: "Waiting for Restart.", color: "#9D9D9D" },
  { key: "version_agent", label: "Waiting for Update.", color: "#9D9D9D" },
];

// The reference design presents the three activity states as the primary
// summary. The two waiting queues remain available through their alerts and
// detail dialogs below, so no queue data is discarded.
const PRIMARY_STATUS_ITEMS = STATUS_ITEMS.slice(0, 3);

const STATUS_CONFIG = {
  active: { label: "Active", color: "#2E7D32", background: "#FFFFFF" },
  warning: { label: "เฝ้าระวัง", color: "#F59E0B", background: "#FFF8D7" },
  audit: { label: "ต้องตรวจสอบ", color: "#E53935", background: "#FDE2E4" },

};

const STATUS_CHIP_TEXT_COLOR = {
  warning: "#4A3500",
};

function getRows(response) {
  if (Array.isArray(response)) return response;
  return response?.data ?? response?.items ?? response?.results ?? [];
}

function getTotal(response) {
  if (Array.isArray(response)) return undefined;

  const total = response?.total ?? response?.count ?? response?.total_count;
  return Number.isFinite(Number(total)) ? Number(total) : undefined;
}

function Agent() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState();
  const [hasNextPage, setHasNextPage] = useState(false);
  const [waitingForUpdate, setWaitingForUpdate] = useState([]);
  const [waitingForRestart, setWaitingForRestart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summaryTotals, setSummaryTotals] = useState();
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [departments, setDepartments] = useState([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [error, setError] = useState("");
  const [typeAlert, setTypeAlert] = useState("")

  const [openWaitingModal, setOpenWaitingModal] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadStatusTotals() {
      try {
        const response = await getAgentStatusTotals({
          signal: controller.signal,
        });
        setSummaryTotals(response);
      } catch (requestError) {
        if (requestError.name !== "AbortError") setSummaryTotals(undefined);
      } finally {
        if (!controller.signal.aborted) setSummaryLoading(false);
      }
    }

    async function loadWaitingForRestart() {
      try {
        const response = await getAgentWaitingForRestart({
          signal: controller.signal,
        });
        setWaitingForRestart(Array.isArray(response) ? response : []);
      } catch (requestError) {
        if (requestError.name !== "AbortError") setWaitingForUpdate([]);
      }
    }

    async function loadWaitingForUpdate() {
      try {
        const response = await getAgentWaitingForUpdate({
          signal: controller.signal,
        });
        setWaitingForUpdate(Array.isArray(response) ? response : []);
      } catch (requestError) {
        if (requestError.name !== "AbortError") setWaitingForUpdate([]);
      }
    }

    loadStatusTotals();
    loadWaitingForUpdate();
    loadWaitingForRestart()
    return () => controller.abort();
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadDepartments() {
      try {
        const response = await getDepartments();
        if (isMounted) setDepartments(Array.isArray(response) ? response : []);
      } catch {
        if (isMounted) setDepartments([]);
      } finally {
        if (isMounted) setDepartmentsLoading(false);
      }
    }

    loadDepartments();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getAgentStatuses({
          limit: pageSize,
          offset: (page - 1) * pageSize,
          computerName: search.trim(),
          status,
          signal: controller.signal,
        });
        const nextRows = getRows(response);

        setRows(nextRows);
        setTotal(getTotal(response));
        setHasNextPage(nextRows.length === pageSize);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setRows([]);
          setTotal(undefined);
          setHasNextPage(false);
          setError(requestError.message || "ไม่สามารถโหลดข้อมูล Agent ได้");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [page, pageSize, search, status]);

  const resetFilters = (callback) => (event) => {
    callback(event.target.value);
    setPageSize(10);
    setPage(1);
  };

  const changePageSize = (event) => {
    setPageSize(Number(event.target.value));
    setPage(1);
  };

  const notificationForAgent = (isOepn, type) => {
    setTypeAlert(type)
    setOpenWaitingModal(isOepn)
  }


  const start = rows.length ? (page - 1) * pageSize + 1 : 0;
  const end = rows.length ? start + rows.length - 1 : 0;
  const canGoNext = total === undefined ? hasNextPage : page * pageSize < total;
  const waitingForUpdateTotal = summaryTotals?.version_agent ?? waitingForUpdate.length;
  const waitingForRestartTotal = summaryTotals?.pending_restart_total ?? waitingForRestart.length;
  // Queue information is shown in the dedicated action cards below the status summary.
  const showLegacyQueueAlerts = false;
  const pendingQueues = [
    {
      id: "update",
      title: "รออัปเดต Agent",
      description: "ตรวจสอบเครื่องที่ต้องอัปเดต Agent version",
      count: waitingForUpdateTotal,
      color: "#2563EB",
      background: "#F3F7FF",
      border: "#CFE0FF",
      Icon: SystemUpdateAltIcon,
    },
    {
      id: "restart",
      title: "รอ Restart เครื่อง",
      description: "เครื่องที่ต้อง Restart เพื่อใช้งาน Agent ต่อ",
      count: waitingForRestartTotal,
      color: "#D97706",
      background: "#FFF8ED",
      border: "#F8D7A6",
      Icon: RestartAltIcon,
    },
  ];
  const departmentCodes = new Map(
    departments.map((department) => [String(department.id), department.code]),
  );

  return (
    <>
      <Paper
        elevation={0}
        sx={{
          mb: 2.25,
          px: { xs: 2.5, sm: 3 },
          py: { xs: 2.25, sm: 2.5 },
          border: "1px solid #E1E8F0",
          borderRadius: 3,
          boxShadow: "0 5px 18px rgba(15, 23, 42, 0.045)",
          "& h1": {
            color: "#0B1530",
            fontSize: { xs: "1.45rem", md: "1.65rem" },
            lineHeight: 1.25,
          },
          "& .MuiTypography-body2": {
            color: "#273A5D",
            fontSize: { xs: "1rem", md: "1.08rem" },
          },
        }}
      >
        <PageTitle
        title="สถานะการทำงาน Agent"
        description="ตรวจสอบการทำงานของ Agent และติดตามเครื่องที่ไม่ได้ Active ตั้งแต่ 4 วันขึ้นไป"
        breadcrumbs={["Agent Active"]}
        showBreadcrumbs={false}
        sx={{ mb: 0 }}
      />
      </Paper>

      {showLegacyQueueAlerts && waitingForUpdateTotal > 0 && (
        <Alert
          severity="error"
          sx={{
            mb: 3,
            borderRadius: 3,
            alignItems: "center",
            backgroundColor: "#FDE2E4", // สีพื้นหลังแดงอ่อนนวลๆ (Red 100)
            color: "#991B1B",            // สีตัวหนังสือแดงเข้มอ่านง่าย (Red 800)
            border: "1px solid #FECACA", // สีขอบแดงอ่อนละมุน
            "& .MuiAlert-icon": {
              color: "#DC2626"           // เปลี่ยนสีไอคอนเตือนด้านหน้าให้ชัดเจน (Red 600)
            }
          }}
          action={
            <Button
              size="small"
              onClick={() => notificationForAgent(true, "update")}
              sx={{
                fontWeight: 700,
                textTransform: "none",
                color: "#991B1B",          // สีปุ่มให้เข้ากับธีมโทนแดง
                "&:hover": {
                  backgroundColor: "transparent" // สีตอนเอาเมาส์ชี้ปุ่ม
                }
              }}
            >
              ดูรายละเอียด ({waitingForUpdateTotal})
            </Button>
          }
        >
          มี Agent จำนวน <strong>{waitingForUpdateTotal} เครื่อง</strong> ที่อยู่ในสถานะรอ restart เครื่องเพื่อ update agent version ใหม่
        </Alert>
      )}
      {showLegacyQueueAlerts && waitingForRestartTotal > 0 && (
        <Alert
          severity="warning"
          sx={{
            mb: 3,
            borderRadius: 3,
            alignItems: "center",
            backgroundColor: "#FEF3C7", // สีพื้นหลังเหลืองนวลๆ (Amber 50)
            color: "#92400E",            // สีตัวหนังสือเหลืองเข้ม/น้ำตาลอ่านง่าย (Amber 800)
            border: "1px solid #FDE68A", // สีขอบเหลืองอ่อนละมุน
            "& .MuiAlert-icon": {
              color: "#D97706"           // เปลี่ยนสีไอคอนเตือนด้านหน้าให้เข้มขึ้นสวยๆ (Amber 600)
            }
          }}
          action={
            <Button
              size="small"
              onClick={() => notificationForAgent(true, "restart")}
              sx={{
                fontWeight: 700,
                textTransform: "none",
                color: "#92400E",          // สีปุ่มให้เข้ากับธีม
                "&:hover": {
                  backgroundColor: "transparent" // สีตอนเอาเมาส์ชี้ปุ่ม
                }
              }}
            >
              ดูรายละเอียด ({waitingForRestartTotal})
            </Button>
          }
        >
          มี Agent จำนวน <strong>{waitingForRestartTotal} เครื่อง</strong> ที่อยู่ในสถานะรอ restart เครื่องเพื่อ update agent version ใหม่
        </Alert>
      )}

      <Paper
        elevation={0}
        sx={{
          p: 0,
          backgroundColor: "transparent",
          boxShadow: "none",
        }}
      >
        <Box sx={{ mb: 2.75 }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(3, minmax(0, 1fr))" },
              gap: 1.75,
            }}
          >
            {PRIMARY_STATUS_ITEMS.map((item) => {
              const displayCount = summaryTotals?.[item.key] ?? 0;

              return (
                <Box
                  key={item.key}
                  sx={{
                    display: "flex",
                    position: "relative",
                    alignItems: "flex-start",
                    gap: 2,
                    minHeight: 106,
                    px: { xs: 2.5, sm: 3 },
                    py: 2.25,
                    borderRadius: 3,
                    bgcolor: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    boxShadow: "0 3px 12px rgba(15, 23, 42, 0.035)",
                  }}
                >
                  <Box sx={{ display: "contents" }}>
                    <Box
                      sx={{
                        width: 39,
                        height: 39,
                        mt: 0.25,
                        borderRadius: "50%",
                        bgcolor: item.color,
                        flexShrink: 0,
                      }}
                    />
                    <Typography
                      noWrap
                      sx={{ color: "#17213D", fontWeight: 500, fontSize: { xs: "1rem", md: "1.1rem" }, lineHeight: 1.35 }}
                    >
                      {item.label}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      position: "absolute",
                      left: { xs: "78px", sm: "80px" },
                      top: "51px",
                      display: "flex",
                      justifyContent: "flex-start",
                      alignItems: "baseline",
                      gap: 0.75,
                    }}
                  >
                    <Typography
                      component="span"
                      sx={{
                        color: "#081536",
                        fontSize: "2.25rem",
                        fontWeight: 600,
                        lineHeight: 1.1,
                      }}
                    >
                      {summaryLoading ? "-" : displayCount}
                    </Typography>
                    <Typography
                      component="span"
                      sx={{ color: "#34435E", fontSize: "1rem" }}
                    >
                      เครื่อง
                    </Typography>
                  </Box>
                </Box>
              );
            })}
          </Box>
          <Box sx={{ mt: 1.75 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 0.75,
                mb: 1.1,
                px: 0.25,
              }}
            >
              <Typography sx={{ color: "#17213D", fontSize: "1rem", fontWeight: 600 }}>
                งานที่ต้องดำเนินการ
              </Typography>
              <Typography variant="body2" sx={{ color: "#64748B", fontSize: "0.85rem" }}>
                ดูรายละเอียดรายเครื่องและดำเนินการต่อได้ทันที
              </Typography>
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
                gap: 1.75,
              }}
            >
              {pendingQueues.map(({ Icon, ...queue }) => (
                <Box
                  key={queue.id}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: { xs: 1.5, sm: 2 },
                    minHeight: 118,
                    px: { xs: 2, sm: 2.5 },
                    py: 1.75,
                    borderRadius: 3,
                    border: `1px solid ${queue.border}`,
                    bgcolor: queue.background,
                  }}
                >
                  <Box
                    sx={{
                      width: 90,
                      height: 90,
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                      borderRadius: 2.25,
                      color: queue.color,
                      bgcolor: "#FFFFFF",
                      boxShadow: "0 2px 8px rgba(15, 23, 42, 0.08)",
                    }}
                  >
                    <Icon sx={{ fontSize: 44 }} />
                  </Box>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography sx={{ color: "#17213D", fontSize: "1rem", fontWeight: 600 }}>
                      {queue.title}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.2, color: "#53647D", fontSize: "0.84rem" }}>
                      {queue.description}
                    </Typography>
                    <Button
                      size="small"
                      onClick={() => notificationForAgent(true, queue.id)}
                      sx={{
                        mt: 0.55,
                        minWidth: 0,
                        px: 0,
                        color: queue.color,
                        fontWeight: 700,
                        textTransform: "none",
                        "&:hover": { bgcolor: "transparent", textDecoration: "underline" },
                      }}
                    >
                      ดูรายละเอียด
                    </Button>
                  </Box>
                  <Box sx={{ minWidth: 42, textAlign: "right" }}>
                    <Typography sx={{ color: queue.color, fontSize: "2rem", fontWeight: 700, lineHeight: 1 }}>
                      {summaryLoading ? "-" : queue.count}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.35, color: "#53647D", fontSize: "0.78rem" }}>
                      เครื่อง
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 1.75, sm: 2 },
            borderRadius: 3,
            border: "1px solid #E1E8F0",
            backgroundColor: "#FFFFFF",
            boxShadow: "0 5px 18px rgba(15, 23, 42, 0.045)",
          }}
        >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: 2,
            mb: 2,
          }}
        >
          <Box sx={{ "& h1": { color: "#0B1530", fontSize: { xs: "1.2rem", md: "1.3rem" }, lineHeight: 1.3, mb: 1.1 } }}>
            <PageTitle title="รายการ Hardware และสถานะ Agent" />
            <Stack
              direction="row"
              spacing={{ xs: 1.5, sm: 2.5 }}
              useFlexGap
              sx={{ flexWrap: "wrap" }}
            >
              <Typography
                component="div"
                variant="body2"
                sx={{
                  color: "#475569",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <Box
                  sx={{
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    bgcolor: "#FACC15",
                  }}
                />{" "}
                สีเหลือง: ไม่ได้ Active 4–6 วัน
              </Typography>
              <Typography
                component="div"
                variant="body2"
                sx={{
                  color: "#475569",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <Box
                  sx={{
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    bgcolor: "#EF4444",
                  }}
                />{" "}
                สีแดง: ไม่ได้ Active 7 วันขึ้นไป
              </Typography>
            </Stack>
          </Box>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.25}
            sx={{
              width: { xs: "100%", md: "auto" },
              alignItems: { sm: "center" },
              flexShrink: 0,
            }}
          >
            <CustomizedInputBase
              value={search}
              onChange={resetFilters(setSearch)}
              placeholder="ค้นหาชื่อเครื่อง"
              sx={{
                width: { xs: "100%", sm: 420 },
                height: 46,
                borderColor: "#D8E1EE",
                borderRadius: 2,
                "& .MuiSvgIcon-root": { color: "#183658" },
              }}
            />
            <FormControl
              size="small"
              sx={{ minWidth: { xs: "100%", sm: 200 } }}
            >
              <Select
                value={status}
                onChange={resetFilters(setStatus)}
                displayEmpty
                IconComponent={KeyboardArrowDownIcon}
                inputProps={{ "aria-label": "กรองสถานะ Agent" }}
                sx={{
                  height: 46,
                  borderRadius: 2,
                  color: "#334155",
                  "& fieldset": { borderColor: "#D8E1EE" },
                }}
              >
                <MenuItem value="">ทุกสถานะ</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="warning">เฝ้าระวัง</MenuItem>
                <MenuItem value="audit">ต้องตรวจสอบ</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Box>

        <Box
          sx={{
            display: "none",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: 1,
            mb: 1.5,
          }}
        >
          <Typography variant="body2" sx={{ color: "#475569" }}>
            Show per page
          </Typography>
          <FormControl size="small" sx={{ minWidth: 84 }}>
            <Select
              value={pageSize}
              onChange={changePageSize}
              sx={{
                height: 40,
                borderRadius: 2,
                "& fieldset": { borderColor: "#D8E1EE" },
              }}
            >
              <MenuItem value={10}>10</MenuItem>
              <MenuItem value={20}>20</MenuItem>
              <MenuItem value={50}>50</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <TableContainer
          sx={{
            border: "1px solid #E2E8F0",
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <Table sx={{ minWidth: 850 }} aria-label="รายการสถานะ Agent">
            <TableHead>
              <TableRow sx={{ bgcolor: "#EAF0F7" }}>
                {[
                  "ชื่อเครื่อง",
                  "Serial Number",
                  "Department",
                  "Agent Version",
                  "Online ล่าสุด",
                  "สถานะ",
                ].map((label) => (
                  <TableCell
                    key={label}
                    sx={{
                      py: 1.5,
                      color: "#334155",
                      fontWeight: 700,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading || departmentsLoading ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    align="center"
                    sx={{ py: 5, color: "#64748B" }}
                  >
                    กำลังโหลดข้อมูล...
                  </TableCell>
                </TableRow>
              ) : rows.length ? (
                rows.map((row, index) => {
                  const statusConfig = STATUS_CONFIG[row.status] ?? {
                    label: row.status || "-",
                    color: "#64748B",
                    background: "#FFFFFF",
                  };

                  return (
                    <TableRow
                      key={`${row.serial_no ?? row.computer_name}-${index}`}
                      sx={{
                        bgcolor: statusConfig.background,
                        "& td": { borderColor: "#E2E8F0" },
                      }}
                    >
                      <TableCell sx={{ color: "#334155", fontWeight: 600 }}>
                        {row.computer_name || "-"}
                      </TableCell>
                      <TableCell sx={{ color: "#475569" }}>
                        {row.serial_no || "-"}
                      </TableCell>
                      <TableCell sx={{ color: "#475569" }}>
                        {row.dept === null || row.dept === undefined
                          ? "-"
                          : (departmentCodes.get(String(row.dept)) ?? "-")}
                      </TableCell>
                      <TableCell sx={{ color: "#475569" }}>
                        {row.version || "-"}
                      </TableCell>
                      <TableCell
                        sx={{ color: "#475569", whiteSpace: "nowrap" }}
                      >
                        {formatThaiDateTime(row.last_online)}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={statusConfig.label}
                          size="small"
                          sx={{
                            minWidth: 92,
                            height: 32,
                            borderRadius: 5,
                            color: STATUS_CHIP_TEXT_COLOR[row.status] ?? "#FFF",
                            bgcolor: statusConfig.color,
                            fontWeight: 700,
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    align="center"
                    sx={{ py: 5, color: "#64748B" }}
                  >
                    ไม่พบข้อมูล Agent
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2,
            mt: 2.5,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              gap: 1.1,
              maxWidth: { xs: "100%", lg: 810 },
              px: 1.5,
              py: 1.15,
              borderRadius: 1.5,
              bgcolor: "#EEF6FF",
              color: "#255291",
            }}
          >
            <InfoOutlinedIcon sx={{ mt: 0.1, color: "#1669D2", fontSize: 22, flexShrink: 0 }} />
            <Typography variant="body2" sx={{ fontSize: "0.9rem", lineHeight: 1.65 }}>
              หมายเหตุ: หาก Agent ล้มเหลว พนักงานลาป่วย/ลากิจ หรือไม่ได้ใช้ Network ของบริษัท ระบบจะไม่สามารถระบุสาเหตุที่แน่นอนได้จนกว่าจะมีการตรวจสอบเพิ่มเติม
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: "#64748B" }}>
            แสดง {start} - {end}
            {total !== undefined ? ` จาก ${total} รายการ` : " รายการ"}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.1 }}>
            <IconButton
              aria-label="หน้าก่อนหน้า"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page === 1 || loading}
              sx={{ width: 44, height: 44, border: "1px solid #D8E1EE", borderRadius: 2, color: "#9AAAC0" }}
            >
              <ChevronLeftIcon />
            </IconButton>
            <Typography
              variant="body2"
              sx={{ display: "none" }}
            >
              หน้า {page}
            </Typography>
            <Box
              sx={{
                minWidth: 44,
                height: 44,
                px: 1.25,
                display: "grid",
                placeItems: "center",
                borderRadius: 1.5,
                color: "#FFFFFF",
                bgcolor: "#1767B7",
                fontWeight: 600,
              }}
            >
              {page}
            </Box>
            <IconButton
              aria-label="หน้าถัดไป"
              onClick={() => setPage((current) => current + 1)}
              disabled={!canGoNext || loading}
              sx={{ width: 44, height: 44, border: "1px solid #D8E1EE", borderRadius: 2, color: "#9AAAC0" }}
            >
              <ChevronRightIcon />
            </IconButton>
            <FormControl size="small" sx={{ minWidth: 142, ml: 0.25 }}>
              <Select
                value={pageSize}
                onChange={changePageSize}
                IconComponent={KeyboardArrowDownIcon}
                sx={{
                  height: 44,
                  borderRadius: 2,
                  color: "#273A5D",
                  "& fieldset": { borderColor: "#D8E1EE" },
                }}
              >
                <MenuItem value={10}>10 รายการ/หน้า</MenuItem>
                <MenuItem value={20}>20 รายการ/หน้า</MenuItem>
                <MenuItem value={50}>50 รายการ/หน้า</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>
      </Paper>
      </Paper>

      <Dialog
        open={openWaitingModal}
        onClose={() => setOpenWaitingModal(false)}
        maxWidth="md"
        fullWidth
        slotProps={{
          paper: { sx: { borderRadius: 3, p: 1 } },
        }}
      >
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: "#0F172A" }}>
            {typeAlert === "update" ? "รายการที่รออัปเดต agent" : "รายการที่รอ restart เครื่อง "}
          </Typography>
          <IconButton onClick={() => setOpenWaitingModal(false)} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #E2E8F0", borderRadius: 2 }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: "#EAF1F8" }}>
                  <TableCell sx={{ fontWeight: 700, color: "#334155" }}>ชื่อเครื่อง</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#334155" }}>Serial Number</TableCell>
                  {typeAlert === "update" && (
                     <TableCell sx={{ fontWeight: 700, color: "#334155" }}>Agent Version เดิม</TableCell>
                  )}
                  {typeAlert === "update" && (
                    <TableCell sx={{ fontWeight: 700, color: "#334155" }}>Online ล่าสุด</TableCell>
                  )}
                  {typeAlert === "restart" && (
                    <TableCell sx={{ fontWeight: 700, color: "#334155" }}>Update ล่าสุด</TableCell>
                  )}
                </TableRow>
              </TableHead>
<TableBody>
  {typeAlert === "update" ? (
    waitingForUpdate.length > 0 ? (
      waitingForUpdate.map((item, index) => (
        <TableRow key={index}>
          <TableCell sx={{ fontWeight: 600, color: "#334155" }}>{item.computer_name || "-"}</TableCell>
          <TableCell sx={{ color: "#475569" }}>{item.serial_no || "-"}</TableCell>
          <TableCell sx={{ color: "#475569" }}>{item.version || "-"}</TableCell>
          <TableCell sx={{ color: "#475569" }}>{formatThaiDateTime(item.last_online)}</TableCell>
          {}
        </TableRow>
      ))
    ) : (
      <TableRow>
        <TableCell colSpan={4} align="center" sx={{ py: 3, color: "#64748B" }}>
          ไม่มีรายการที่รออัปเดต
        </TableCell>
      </TableRow>
    )
  ) : (
    waitingForRestart.length > 0 ? (
      waitingForRestart.map((item, index) => (
        <TableRow key={index}>
          <TableCell sx={{ fontWeight: 600, color: "#334155" }}>{item.computer_name || "-"}</TableCell>
          <TableCell sx={{ color: "#475569" }}>{item.serial_no || "-"}</TableCell>
          {typeAlert === "update" && (
            <TableCell sx={{ color: "#475569" }}>{formatThaiDateTime(item.last_online)}</TableCell>
          )}
          {typeAlert === "restart" && (
            <TableCell sx={{ color: "#475569" }}>{formatThaiDateTime(item.updated_time)}</TableCell>
          )}
        </TableRow>
      ))
    ) : (
      <TableRow>
        <TableCell colSpan={4} align="center" sx={{ py: 3, color: "#64748B" }}>
          ไม่มีรายการที่รอ restart
        </TableCell>
      </TableRow>
    )
  )}
</TableBody>
            </Table>
          </TableContainer>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            variant="contained"
            onClick={() => setOpenWaitingModal(false)}
            sx={{ borderRadius: 2, bgcolor: "#0F172A", textTransform: "none", "&:hover": { bgcolor: "#1E293B" } }}
          >
            ปิด
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default Agent;
