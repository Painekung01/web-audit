import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert, Box, Button, Checkbox, CircularProgress, InputAdornment,
  Paper, Stack, TablePagination, TextField, Typography,
} from "@mui/material";
import AppsOutlinedIcon from "@mui/icons-material/AppsOutlined";
import SearchIcon from "@mui/icons-material/Search";
import { getAllComputersProgramReports, getRequiredInstallPrograms } from "../../services/auditService";
import SpecificProgramsBatchDialog from "./SpecificProgramsBatchDialog";
import { COLORS, PANEL_SX } from "./programsReportTheme";

const actionButtonSx = {
  minHeight: 42, px: 1.7, minWidth: 0, borderRadius: "7px", fontSize: "0.95rem",
  fontWeight: 700, textTransform: "none", whiteSpace: "nowrap", boxShadow: "none",
};

export default function RequiredInstallProgramList({ requiredInstall = true, initialPrograms = [] }) {
  const [programs, setPrograms] = useState(initialPrograms);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(5);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [batch, setBatch] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const batchIdRef = useRef(0);

  useEffect(() => {
    const refresh = () => setRefreshVersion((version) => version + 1);
    window.addEventListener("program-status-changed", refresh);
    return () => window.removeEventListener("program-status-changed", refresh);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function loadPrograms() {
      setIsLoading(true);
      setLoadError("");
      try {
        const rows = requiredInstall
          ? await getRequiredInstallPrograms({ signal: controller.signal })
          : await getAllComputersProgramReports({ signal: controller.signal });
        if (!Array.isArray(rows)) throw new Error("รูปแบบข้อมูลรายการโปรแกรมไม่ถูกต้อง");
        if (controller.signal.aborted) return;
        // This list is a policy from the master catalog, regardless of installed machines.
        const nextPrograms = rows.map(({ id, program_name }) => ({ programId: id, programName: program_name ?? "-" }));
        const validIds = new Set(nextPrograms.map((program) => program.programId));
        setPrograms(nextPrograms);
        setSelectedIds((current) => new Set([...current].filter((id) => validIds.has(id))));
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(error.message || "ไม่สามารถโหลดรายการโปรแกรมได้");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    loadPrograms();
    return () => controller.abort();
  }, [refreshVersion, requiredInstall]);

  const filteredPrograms = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return programs.filter((program) => !query || program.programName.toLocaleLowerCase().includes(query));
  }, [programs, search]);
  const selectedPrograms = programs.filter((program) => selectedIds.has(program.programId));
  const validPage = Math.min(page, Math.max(0, Math.ceil(filteredPrograms.length / pageSize) - 1));
  const visiblePrograms = filteredPrograms.slice(validPage * pageSize, (validPage + 1) * pageSize);
  const allVisibleSelected = visiblePrograms.length > 0 && visiblePrograms.every((program) => selectedIds.has(program.programId));
  const someVisibleSelected = visiblePrograms.some((program) => selectedIds.has(program.programId));
  const controlsDisabled = isSaving || isLoading || Boolean(loadError);

  const openBatch = (action) => {
    if (!selectedPrograms.length || controlsDisabled) return;
    batchIdRef.current += 1;
    setBatch({ id: batchIdRef.current, action, programs: [...selectedPrograms] });
    setNotice(null);
  };

  const handleBatchResult = ({ succeeded, failed }) => {
    if (succeeded.length) {
      const succeededIds = new Set(succeeded.map((program) => program.programId));
      setSelectedIds((current) => new Set([...current].filter((id) => !succeededIds.has(id))));
      window.dispatchEvent(new Event("program-status-changed"));
    }
    setNotice({ severity: failed.length ? "warning" : "success", message: failed.length
      ? `สำเร็จ ${succeeded.length} โปรแกรม ยังไม่สำเร็จ ${failed.length} โปรแกรม ตรวจรายละเอียดในหน้าต่างยืนยัน`
      : `ดำเนินการสำเร็จ ${succeeded.length} โปรแกรม` });
  };

  return (
    <Paper elevation={0} sx={{ ...PANEL_SX, minWidth: 0, overflow: "hidden" }}>
      <Stack direction={{ xs: "column", md: "row" }} sx={{ gap: 2, justifyContent: "space-between", alignItems: { xs: "stretch", md: "center" }, px: { xs: 2, sm: 2.75 }, pt: 2.5, pb: 2 }}>
        <Typography sx={{ color: COLORS.ink, fontSize: "1.3rem", fontWeight: 800 }}>รายการโปรแกรม</Typography>
        <TextField size="small" value={search} placeholder="ค้นหาชื่อโปรแกรม"
          onChange={(event) => { setSearch(event.target.value); setPage(0); }}
          slotProps={{ htmlInput: { "aria-label": "ค้นหาชื่อโปรแกรม" }, input: { startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: COLORS.muted, fontSize: 21 }} /></InputAdornment> } }}
          sx={{ width: { xs: "100%", md: 380 }, "& .MuiOutlinedInput-root": { borderRadius: "7px" } }} />
      </Stack>
      <Box sx={{ px: { xs: 2, sm: 2.75 }, pb: 2 }}>
        <Stack direction="row" sx={{ flexWrap: "wrap", alignItems: "center", gap: 1.5, py: 1.5, borderRadius: "8px" }}>
          <Typography sx={{ color: COLORS.ink, fontSize: "1rem", fontWeight: 750, mr: "auto" }}>เลือกแล้ว {selectedPrograms.length} โปรแกรม</Typography>
          <Stack role="group" aria-label={requiredInstall ? "คำสั่งสำหรับโปรแกรมบังคับที่เลือก" : "คำสั่งสำหรับโปรแกรมที่ใช้ได้ทุกเครื่องที่เลือก"} direction="row" sx={{ flexWrap: "wrap", gap: 1, justifyContent: { xs: "flex-start", lg: "flex-end" } }}>
            <Button color="error" variant="outlined" disabled={!selectedPrograms.length || controlsDisabled} onClick={() => openBatch("revokeAll")} sx={actionButtonSx}>ยกเลิกสิทธิ์ทุกเครื่อง</Button>
            <Button variant="contained" disabled={!selectedPrograms.length || controlsDisabled} onClick={() => openBatch(requiredInstall ? "allow" : "require")} sx={actionButtonSx}>
              {requiredInstall ? "อนุญาตทุกเครื่อง" : "บังคับติดตั้งทุกเครื่อง"}
            </Button>
            <Button color="error" variant="text" disabled={!selectedPrograms.length || controlsDisabled} onClick={() => openBatch("expire")}
              sx={{ ...actionButtonSx, bgcolor: COLORS.redSoft }}>ยกเลิกใช้งาน</Button>
          </Stack>
        </Stack>

        {notice && <Alert severity={notice.severity} onClose={() => setNotice(null)} sx={{ mb: 1.5 }}>{notice.message}</Alert>}
        {loadError && <Alert severity="error" sx={{ mb: 1.5 }} action={<Button color="inherit" onClick={() => setRefreshVersion((version) => version + 1)}>ลองใหม่</Button>}>{loadError}</Alert>}
        {isLoading && <Stack direction="row" role="status" sx={{ alignItems: "center", gap: 1, py: 1, color: COLORS.muted }}><CircularProgress size={18} />กำลังโหลดรายการโปรแกรม...</Stack>}
        <Box sx={{ border: `1px solid ${COLORS.line}`, borderRadius: "8px", overflow: "hidden",my: 1.5 }}>
          <Stack direction="row" sx={{ alignItems: "center", px: { xs: 1, sm: 2 }, py: 0.25, bgcolor: "#f5f9ff", borderBottom: `1px solid ${COLORS.line}` }}>
            <Checkbox checked={allVisibleSelected} indeterminate={someVisibleSelected && !allVisibleSelected}
              disabled={controlsDisabled || !visiblePrograms.length} slotProps={{ input: { "aria-label": "เลือกทั้งหมดในหน้านี้" } }}
              onChange={() => setSelectedIds((current) => {
                const next = new Set(current);
                for (const program of visiblePrograms) { if (allVisibleSelected) next.delete(program.programId); else next.add(program.programId); }
                return next;
              })} sx={{ mr: 1 }} />
            <Typography sx={{ color: COLORS.ink, fontSize: "0.95rem", fontWeight: 700 }}>เลือกทั้งหมดในหน้านี้</Typography>
          </Stack>
          {visiblePrograms.map((program) => <Box key={program.programId}
            sx={{ display: "flex", alignItems: "center", gap: { xs: 0.5, sm: 1.7 }, minHeight: 66, px: { xs: 1, sm: 2 }, py: 1, bgcolor: selectedIds.has(program.programId) ? COLORS.blueSoft : "#fff", borderBottom: `1px solid ${COLORS.line}`, "&:last-child": { borderBottom: 0 } }}>
            <Checkbox checked={selectedIds.has(program.programId)} disabled={controlsDisabled}
              slotProps={{ input: { "aria-label": `เลือก ${program.programName}` } }}
              onChange={() => setSelectedIds((current) => {
                const next = new Set(current);
                if (next.has(program.programId)) next.delete(program.programId); else next.add(program.programId);
                return next;
              })} />
            <AppsOutlinedIcon sx={{ color: COLORS.blue, fontSize: 26, flexShrink: 0, display: { xs: "none", sm: "block" } }} />
            <Typography sx={{ flex: 1, minWidth: 0, color: COLORS.ink, fontSize: "1rem", fontWeight: 750, overflowWrap: "anywhere", lineHeight: 1.5 }}>{program.programName}</Typography>
          </Box>)}
          {!isLoading && !loadError && !visiblePrograms.length && <Typography sx={{ py: 5, px: 2, textAlign: "center", color: COLORS.muted }}>
            {search.trim() ? "ไม่พบโปรแกรมที่ค้นหา" : "ยังไม่มีโปรแกรมในรายการนี้"}
          </Typography>}
        </Box>
        <TablePagination component="div" count={filteredPrograms.length} page={validPage} rowsPerPage={pageSize}
          onPageChange={(_, nextPage) => setPage(nextPage)} rowsPerPageOptions={[5, 10, 25]}
          onRowsPerPageChange={(event) => { setPageSize(Number(event.target.value)); setPage(0); }}
          labelRowsPerPage="แสดงต่อหน้า" labelDisplayedRows={({ from, to, count }) => `${from}–${to} จาก ${count} โปรแกรม`}
          getItemAriaLabel={(type) => type === "next" ? "หน้าถัดไป" : "หน้าก่อนหน้า"}
          sx={{ color: COLORS.text, "& .MuiTablePagination-toolbar": { flexWrap: "wrap", justifyContent: "flex-end", px: 0, gap: 0.5 }, "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": { fontSize: "0.9rem" }, "& .MuiTablePagination-actions": { ml: 1 } }} />
      </Box>
      {batch && <SpecificProgramsBatchDialog key={batch.id} action={batch.action} programs={batch.programs}
        onClose={() => setBatch(null)} onResult={handleBatchResult} onBusyChange={setIsSaving} />}
    </Paper>
  );
}
