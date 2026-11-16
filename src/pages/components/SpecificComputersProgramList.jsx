import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert, Box, Button, ButtonBase, Checkbox, CircularProgress, Collapse,
  InputAdornment, Paper, Stack, TablePagination, TextField, Typography,
} from "@mui/material";
import AppsOutlinedIcon from "@mui/icons-material/AppsOutlined";
import ComputerOutlinedIcon from "@mui/icons-material/ComputerOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import SearchIcon from "@mui/icons-material/Search";
import { getSpecificComputersProgramReports } from "../../services/auditService";
import SpecificProgramsBatchDialog from "./SpecificProgramsBatchDialog";
import { COLORS, PANEL_SX } from "./programsReportTheme";

function normalizePrograms(privileges) {
  const programsById = new Map();
  for (const { privilege_id, program_id, program_name, serial_no, computer_name } of privileges) {
    const program = programsById.get(program_id) ?? { programId: program_id, programName: program_name ?? "-", computers: [] };
    // A LEFT JOIN row without a privilege is not a machine.
    if (serial_no != null && !program.computers.some((computer) => computer.serialNo === serial_no)) {
      program.computers.push({ id: privilege_id ?? `${program_id}:${serial_no}`, computerName: computer_name ?? serial_no, serialNo: serial_no });
    }
    programsById.set(program_id, program);
  }
  return [...programsById.values()].filter((program) => program.computers.length > 0);
}

const actionButtonSx = {
  minHeight: 42, px: 1.7, minWidth: 0, borderRadius: "7px", fontSize: "0.95rem",
  fontWeight: 700, textTransform: "none", whiteSpace: "nowrap", boxShadow: "none",
};

function ProgramRow({ program, selected, expanded, disabled, onSelect, onToggle, onRevoke }) {
  const detailsId = `specific-program-${program.programId}`;
  return (
    <Box sx={{ borderBottom: `1px solid ${COLORS.line}`, "&:last-child": { borderBottom: 0 } }}>
      <Box sx={{ display: "flex", alignItems: "center", px: { xs: 1, sm: 2 }, bgcolor: selected ? COLORS.blueSoft : "#fff" }}>
        <Checkbox checked={selected} onChange={onSelect} disabled={disabled}
          slotProps={{ input: { "aria-label": `เลือก ${program.programName}` } }} sx={{ mr: { xs: 0, sm: 1 } }} />
        <ButtonBase onClick={onToggle} aria-expanded={expanded} aria-controls={detailsId}
          sx={{ flex: 1, minWidth: 0, minHeight: 66, py: 1.25, pr: 1, gap: { xs: 1, sm: 1.7 }, justifyContent: "flex-start", textAlign: "left", borderRadius: "4px", "&.Mui-focusVisible": { outline: `2px solid ${COLORS.blue}`, outlineOffset: -2 } }}>
          <AppsOutlinedIcon sx={{ color: COLORS.blue, fontSize: 26, flexShrink: 0, display: { xs: "none", sm: "block" } }} />
          <Typography sx={{ flex: 1, minWidth: 0, color: COLORS.ink, fontSize: "1rem", fontWeight: 750, overflowWrap: "anywhere", lineHeight: 1.5 }}>{program.programName}</Typography>
          <Typography component="span" sx={{ ml: 1, color: COLORS.text, fontSize: "0.95rem", whiteSpace: "nowrap" }}>{program.computers.length} เครื่อง</Typography>
          <ExpandMoreIcon sx={{ color: COLORS.text, flexShrink: 0, transform: expanded ? "rotate(180deg)" : "none", transition: "transform 150ms" }} />
        </ButtonBase>
      </Box>
      <Collapse in={expanded} unmountOnExit>
        <Box id={detailsId} sx={{ ml: { xs: 3, sm: 9 }, mr: { xs: 2, sm: 3 }, py: 1 }}>
          {program.computers.map((computer) => (
            <Stack key={computer.id} direction="row"
              sx={{ alignItems: "center", justifyContent: "space-between", gap: 2, minHeight: 56, py: 1, borderBottom: "1px solid #edf2f8", "&:last-child": { borderBottom: 0 } }}>
              <Stack direction="row" sx={{ alignItems: "center", gap: 1.4, minWidth: 0 }}>
                <ComputerOutlinedIcon sx={{ color: COLORS.text, fontSize: 22, flexShrink: 0 }} />
                <Typography sx={{ color: COLORS.ink, fontSize: "0.95rem", overflowWrap: "anywhere" }}>{computer.computerName}</Typography>
              </Stack>
              <Button variant="text" color="error" disabled={disabled}
                aria-label={`ยกเลิกสิทธิ์ ${computer.computerName} สำหรับ ${program.programName}`}
                onClick={() => onRevoke({ programId: program.programId, programName: program.programName, computer })}
                sx={{ minWidth: 0, px: 0.8, py: 0.5, flexShrink: 0, fontSize: "0.95rem", fontWeight: 600, textTransform: "none", whiteSpace: "nowrap", border: 0 }}>
                ยกเลิกสิทธิ์
              </Button>
            </Stack>
          ))}
        </Box>
      </Collapse>
    </Box>
  );
}

export default function SpecificComputersProgramList({ programs = [], onRevoke }) {
  const [apiPrograms, setApiPrograms] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(5);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [batch, setBatch] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const batchIdRef = useRef(0);

  useEffect(() => {
    const refresh = () => setRefreshVersion((version) => version + 1);
    window.addEventListener("program-status-changed", refresh);
    window.addEventListener("program-privilege-revoked", refresh);
    return () => {
      window.removeEventListener("program-status-changed", refresh);
      window.removeEventListener("program-privilege-revoked", refresh);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function loadPrograms() {
      setIsLoading(true);
      setLoadError("");
      try {
        const rows = await getSpecificComputersProgramReports({ signal: controller.signal });
        if (!Array.isArray(rows)) throw new Error("รูปแบบข้อมูลรายการโปรแกรมไม่ถูกต้อง");
        if (controller.signal.aborted) return;
        const nextPrograms = normalizePrograms(rows);
        const validIds = new Set(nextPrograms.map((program) => program.programId));
        setApiPrograms(nextPrograms);
        setSelectedIds((current) => new Set([...current].filter((id) => validIds.has(id))));
        setExpandedIds((current) => new Set([...current].filter((id) => validIds.has(id))));
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(error.message || "ไม่สามารถโหลดรายการโปรแกรมได้");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    loadPrograms();
    return () => controller.abort();
  }, [refreshVersion]);

  const displayedPrograms = useMemo(
    () => apiPrograms ?? programs.filter((program) => program.computers.length > 0),
    [apiPrograms, programs],
  );
  const filteredPrograms = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return displayedPrograms.filter((program) => !query || program.programName.toLocaleLowerCase().includes(query)
      || program.computers.some((computer) => computer.computerName.toLocaleLowerCase().includes(query)));
  }, [displayedPrograms, search]);
  const selectedPrograms = displayedPrograms.filter((program) => selectedIds.has(program.programId));
  const validPage = Math.min(page, Math.max(0, Math.ceil(filteredPrograms.length / pageSize) - 1));
  const visiblePrograms = filteredPrograms.slice(validPage * pageSize, (validPage + 1) * pageSize);
  const allVisibleSelected = visiblePrograms.length > 0 && visiblePrograms.every((program) => selectedIds.has(program.programId));
  const someVisibleSelected = visiblePrograms.some((program) => selectedIds.has(program.programId));
  const controlsDisabled = isSaving || isLoading || Boolean(loadError);

  const toggleSet = (setter, id) => setter((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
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
        <TextField size="small" value={search} placeholder="ค้นหาชื่อโปรแกรมหรือชื่อเครื่อง"
          onChange={(event) => { setSearch(event.target.value); setPage(0); }}
          slotProps={{ htmlInput: { "aria-label": "ค้นหาชื่อโปรแกรมหรือชื่อเครื่อง" }, input: { startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: COLORS.muted, fontSize: 21 }} /></InputAdornment> } }}
          sx={{ width: { xs: "100%", md: 380 }, "& .MuiOutlinedInput-root": { borderRadius: "7px" } }} />
      </Stack>
      <Box sx={{ px: { xs: 2, sm: 2.75 }, pb: 2 }}>
        <Stack direction="row"
          sx={{ flexWrap: "wrap", alignItems: "center", gap: 1.5, py:1.5, borderRadius: "8px" }}>
          <Stack direction="row" sx={{ flexWrap: "wrap", alignItems: "center", gap: 1, mr: "auto" }}>
            <Typography sx={{ color: COLORS.ink, fontSize: "1rem", fontWeight: 750 }}>เลือกแล้ว {selectedPrograms.length} โปรแกรม</Typography>
            {/* {selectedPrograms.length > 0 && <Button variant="text" disabled={isSaving} onClick={() => setSelectedIds(new Set())}
              sx={{ color: COLORS.muted, textTransform: "none", fontSize: "0.9rem", minWidth: 0, whiteSpace: "nowrap" }}>ยกเลิกการเลือก</Button>} */}
          </Stack>
          <Stack role="group" aria-label="คำสั่งสำหรับโปรแกรมที่เลือก" direction="row" sx={{ flexWrap: "wrap", gap: 1, justifyContent: { xs: "flex-start", lg: "flex-end" } }}>
            <Button color="error" variant="outlined" disabled={!selectedPrograms.length || controlsDisabled} onClick={() => openBatch("revoke")} sx={actionButtonSx}>ยกเลิกสิทธิ์รายเครื่องทั้งหมด</Button>
            <Button variant="contained" disabled={!selectedPrograms.length || controlsDisabled} onClick={() => openBatch("allow")} sx={actionButtonSx}>อนุญาตทุกเครื่อง</Button>
            <Button variant="outlined" disabled={!selectedPrograms.length || controlsDisabled} onClick={() => openBatch("require")} sx={actionButtonSx}>บังคับติดตั้งทุกเครื่อง</Button>
            <Button color="error" variant="text" disabled={!selectedPrograms.length || controlsDisabled} onClick={() => openBatch("expire")}
              sx={{ ...actionButtonSx, bgcolor: COLORS.redSoft }}>ยกเลิกใช้งาน</Button>
          </Stack>
        </Stack>
        
        {notice && <Alert severity={notice.severity} onClose={() => setNotice(null)} sx={{ mb: 1.5 }}>{notice.message}</Alert>}
        {loadError && <Alert severity="error" sx={{ mb: 1.5 }} action={<Button color="inherit" onClick={() => setRefreshVersion((version) => version + 1)}>ลองใหม่</Button>}>{loadError}</Alert>}
        {isLoading && <Stack direction="row" role="status" sx={{ alignItems: "center", gap: 1, py: 1, color: COLORS.muted }}><CircularProgress size={18} />กำลังโหลดรายการโปรแกรม...</Stack>}
        <Box sx={{ border: `1px solid ${COLORS.line}`, borderRadius: "8px", overflow: "hidden" }}>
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
          {visiblePrograms.map((program) => <ProgramRow key={program.programId} program={program}
            selected={selectedIds.has(program.programId)} expanded={expandedIds.has(program.programId)} disabled={controlsDisabled}
            onSelect={() => toggleSet(setSelectedIds, program.programId)} onToggle={() => toggleSet(setExpandedIds, program.programId)} onRevoke={onRevoke} />)}
          {!isLoading && !loadError && !visiblePrograms.length && <Typography sx={{ py: 5, px: 2, textAlign: "center", color: COLORS.muted }}>
            {search.trim() ? "ไม่พบโปรแกรมหรือชื่อเครื่องที่ค้นหา" : "ยังไม่มีโปรแกรมในรายการนี้"}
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
