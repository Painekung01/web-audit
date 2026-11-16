import { useMemo } from "react";
import {
  Box,
  FormControl,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import DevicesOtherOutlinedIcon from "@mui/icons-material/DevicesOtherOutlined";
import { COLORS, PANEL_SX, formatProgramsReportDateTime } from "./programsReportTheme";

const PROGRAM_AUDIT_STATUS = {
  1: { label: "ต้องติดตั้งเพิ่ม", color: "#1b64d8", background: "#e9f1ff" },
  2: { label: "รออนุมัติการใช้งาน", color: "#9a5a00", background: "#fff3d8" },
  3: { label: "ไม่อนุญาตให้ใช้งาน", color: "#b42318", background: "#ffe5e8" },
  4: { label: "ยกเลิกการใช้งานแล้ว", color: "#a1295a", background: "#fce7f3" },
};

const PROGRAM_AUDIT_FILTERS = [
  { value: "", label: "ทุกสถานะ" },
  { value: 1, label: "ต้องติดตั้งเพิ่ม" },
  { value: 2, label: "รอการอนุมัติ" },
  { value: 3, label: "ไม่อนุญาต" },
  { value: 4, label: "ยกเลิกใช้งานแล้ว" },
];

function ProgramAuditStatus({ program }) {
  const status = PROGRAM_AUDIT_STATUS[program.violationType]
    ?? (program.isExpired ? PROGRAM_AUDIT_STATUS[4] : null);

  if (!status) return null;

  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        px: 0.8,
        py: 0.25,
        borderRadius: "999px",
        color: status.color,
        bgcolor: status.background,
        fontSize: "0.8rem",
        fontWeight: 800,
        lineHeight: 1.35,
      }}
    >
      {status.label}
    </Box>
  );
}

function SummaryCard({ icon, value, label, detail, color, background }) {
  return (
    <Paper elevation={0} sx={{ ...PANEL_SX, minHeight: 124, p: "20px 22px", flex: 1 }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
        <Box
          sx={{
            display: "grid",
            placeItems: "center",
            flex: "0 0 auto",
            width: 36,
            height: 36,
            borderRadius: "8px",
            color,
            bgcolor: background,
          }}
        >
          <Box sx={{ display: "flex", transform: "scale(.84)" }}>{icon}</Box>
        </Box>
        <Typography sx={{ color: "#71829b", fontSize: "0.95rem", fontWeight: 800, lineHeight: 1.35 }}>{label}</Typography>
      </Stack>
      <Typography sx={{ color: "#1d385d", fontSize: "2rem", fontWeight: 800, lineHeight: 1, mt: 1.15 }}>{value}</Typography>
      <Typography sx={{ color: "#8192a9", fontSize: "0.9rem", lineHeight: 1.45, mt: 0.7 }}>{detail}</Typography>
    </Paper>
  );
}

function ProgramsReviewQueue({
  activeComputerCount,
  activeFindingCount,
  currentPage,
  isLoading,
  loadError,
  onOpenProgram,
  onPageChange,
  onPageSizeChange,
  onSearchChange,
  pageSize,
  search,
  totalItems,
  visibleGroups,
  violationTypeFilter,
  onViolationTypeChange,
}) {
  const displayedGroups = visibleGroups;
  const displayedTotal = totalItems;
  const displayedComputerCount = useMemo(
    () => new Set(displayedGroups.flatMap((group) => group.computers.map((computer) => computer.computerName))).size,
    [displayedGroups],
  );
  const totalPages = Math.max(1, Math.ceil(displayedTotal / pageSize));
  const paginationPage = Math.min(currentPage - 1, totalPages - 1);

  const handleRowKeyDown = (event, group) => {
    if (!isLoading && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      onOpenProgram(group);
    }
  };

  return (
    <>
      <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mb: 2.4 }}>
        <SummaryCard
          icon={<WarningAmberOutlinedIcon fontSize="small" />}
          value={activeFindingCount}
          label="รายการที่ต้องดำเนินการ"
          detail="อนุญาต หรือ ติดตามการถอนการติดตั้ง"
          color={COLORS.red}
          background={COLORS.redSoft}
        />
        <SummaryCard
          icon={<DevicesOtherOutlinedIcon fontSize="small" />}
          value={displayedGroups ? displayedComputerCount : activeComputerCount}
          label="เครื่องที่ได้รับผลกระทบ"
          detail="จากรายการที่กำลังรอตรวจสอบ"
          color={COLORS.blue}
          background="#edf6ff"
        />
      </Stack>

      <Paper elevation={0} sx={{ ...PANEL_SX, overflow: "hidden" }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          sx={{
            alignItems: { xs: "stretch", md: "center" },
            justifyContent: "space-between",
            p: "20px 22px 16px",
          }}
        >
          <Box>
            <Typography sx={{ color: COLORS.ink, fontSize: "1.3rem", fontWeight: 800 }}>คิวรอตรวจสอบ</Typography>
            <Typography sx={{ color: "#7588a4", fontSize: "0.95rem", mt: 0.35 }}>
              คลิกที่แถวของโปรแกรมเพื่อดำเนินการ
            </Typography>
          </Box>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ width: { xs: "100%", md: "auto" } }}>
            <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 185 } }}>
              <Select
                value={violationTypeFilter}
                onChange={(event) => {
                  onViolationTypeChange(event.target.value);
                }}
                displayEmpty
                inputProps={{ "aria-label": "กรองตามสถานะโปรแกรม" }}
                sx={{
                  height: 46,
                  borderRadius: "8px",
                  color: COLORS.text,
                  fontWeight: 700,
                  "& .MuiSelect-select": { py: 1.2 },
                }}
              >
                {PROGRAM_AUDIT_FILTERS.map((filter) => (
                  <MenuItem key={String(filter.value)} value={filter.value}>
                    {filter.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              size="small"
              placeholder="ค้นหาชื่อโปรแกรม หรือชื่อเครื่อง"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              sx={{ width: { xs: "100%", md: 320 }, "& .MuiOutlinedInput-root": { height: 46, borderRadius: "8px", color: COLORS.text } }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" sx={{ color: "#7990ac" }} />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Stack>
        </Stack>
        <Box sx={{ mx: { xs: 1.5, sm: "22px" }, mb: { xs: 1.5, sm: "22px" }, overflow: "hidden", border: `1px solid ${COLORS.line}`, borderRadius: "9px" }}>
          <TableContainer>
            <Table sx={{ minWidth: 700 }} aria-busy={isLoading} aria-label="รายการโปรแกรมที่ต้องตรวจสอบ">
              <TableHead>
                <TableRow sx={{ bgcolor: "#edf4fd" }}>
                  <TableCell sx={{ height: 50, color: "#466182", fontWeight: 800, fontSize: "0.95rem" }}>โปรแกรม</TableCell>
                  <TableCell sx={{ height: 50, color: "#466182", fontWeight: 800, fontSize: "0.95rem" }}>พบในเครื่อง</TableCell>
                  <TableCell sx={{ height: 50, color: "#466182", fontWeight: 800, fontSize: "0.95rem" }}>พบล่าสุด</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {displayedGroups.map((group) => {
                  const computers = group.computers.map((computer) => computer.computerName);
                  return (
                  <TableRow
                      hover
                      key={group.programId}
                      onClick={() => { if (!isLoading) onOpenProgram(group); }}
                      onKeyDown={(event) => handleRowKeyDown(event, group)}
                      tabIndex={isLoading ? -1 : 0}
                      aria-disabled={isLoading}
                      sx={{
                        cursor: "pointer",
                        bgcolor: group.isExpired ? "#fff4f5" : "transparent",
                        "& td": { borderColor: group.isExpired ? "#f3d3d8" : "#e4edf7" },
                        "&:hover": { bgcolor: group.isExpired ? "#ffebee" : "#fbfdff" },
                        "&:focus-visible": { outline: "2px solid #71adef", outlineOffset: -2 },
                      }}
                    >
                      <TableCell sx={{ height: 76, borderColor: "#e4edf7" }}>
                        <Stack direction="row" useFlexGap sx={{ alignItems: "center", flexWrap: "wrap", columnGap: 0.8, rowGap: 0.45 }}>
                          <Typography sx={{ color: "#263f63", fontSize: "1rem", fontWeight: 800 }}>{group.programName}</Typography>
                          <ProgramAuditStatus program={group} />
                        </Stack>
                        <Typography sx={{ color: "#7e90aa", fontSize: "0.9rem", mt: 0.3 }}>พบ {group.computers.length} เครื่อง</Typography>
                      </TableCell>
                      <TableCell sx={{ color: "#58708f", fontSize: "0.95rem", borderColor: "#e4edf7" }}>
                        {computers.slice(0, 3).join(", ")}{computers.length > 3 ? ` +${computers.length - 3}` : ""} 
                      </TableCell>
                      <TableCell sx={{ color: "#58708f", fontSize: "0.95rem", borderColor: "#e4edf7" }}>
                        {formatProgramsReportDateTime(group.latestCreatedTime)}
                      </TableCell>
                    </TableRow>
                  );
                })}
                {displayedGroups.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} align="center" sx={{ py: 7, color: "#6c819e" }}>
                        <Typography sx={{ color: "#27486f", fontSize: "1.1rem", fontWeight: 800, mb: 0.5 }}>
                        {isLoading ? "กำลังโหลดรายการโปรแกรม..." : loadError ? "ไม่สามารถโหลดรายการโปรแกรมได้" : displayedTotal === 0 ? "ไม่มีรายการที่ต้องตรวจสอบ" : "ไม่พบรายการที่ค้นหา"}
                      </Typography>
                      <Typography variant="body2">
                        {isLoading ? "" : loadError || (displayedTotal === 0 ? "โปรแกรมทั้งหมดได้รับการกำหนดสิทธิ์แล้ว" : "ลองค้นหาด้วยชื่อโปรแกรมหรือชื่อเครื่อง")}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
        <TablePagination
          component="div"
          count={displayedTotal}
          page={paginationPage}
          onPageChange={(_, nextPage) => onPageChange(nextPage + 1)}
          rowsPerPage={pageSize}
          onRowsPerPageChange={(event) => onPageSizeChange(Number(event.target.value))}
          rowsPerPageOptions={[5, 10, 25, 50]}
          labelRowsPerPage="แสดงต่อหน้า:"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} จาก ${count}`}
          showFirstButton
          showLastButton
          sx={{
            borderTop: `1px solid ${COLORS.line}`,
            color: "#58708f",
            px: { xs: 1, sm: 2 },
            "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": {
              color: "#58708f",
              fontSize: "0.9rem",
              fontWeight: 700,
            },
            "& .MuiTablePagination-select": { fontSize: "0.9rem", fontWeight: 700 },
          }}
        />
      </Paper>
    </>
  );
}

export default ProgramsReviewQueue;
