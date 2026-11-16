import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert, Box, Button, Checkbox, Chip, CircularProgress, InputAdornment,
  Paper, Stack, TablePagination, TextField, Typography,
} from "@mui/material";
import AppsOutlinedIcon from "@mui/icons-material/AppsOutlined";
import SearchIcon from "@mui/icons-material/Search";
import { getAllMasterPrograms } from "../../services/auditService";
import SpecificProgramsBatchDialog from "./SpecificProgramsBatchDialog";
import MasterProgramComputerPicker from "./MasterProgramComputerPicker";
import { COLORS, PANEL_SX } from "./programsReportTheme";

const STATUS_LABELS = {
  0: { label: "ใช้ได้ทุกเครื่อง · ไม่บังคับติดตั้ง", color: COLORS.green, background: COLORS.greenSoft },
  1: { label: "บังคับติดตั้งทุกเครื่อง", color: "#146bda", background: COLORS.blueSoft },
  2: { label: "ใช้ได้เฉพาะเครื่อง", color: "#146bda", background: COLORS.blueSoft },
  3: { label: "ต้องตรวจสอบ", color: "#bd3845", background: COLORS.redSoft },
};
const INACTIVE_STATUS = { label: "ยกเลิกใช้งาน", color: "#8a5b00", background: "#fff4d8" };
const UNKNOWN_STATUS = { label: "ไม่ระบุสถานะ", color: "#5a6f8d", background: "#edf2f8" };
const actionButtonSx = {
  minHeight: 42, px: 1.7, minWidth: 0, borderRadius: "7px", fontSize: "0.95rem",
  fontWeight: 700, textTransform: "none", whiteSpace: "nowrap", boxShadow: "none",
};

export default function MasterProgramSelectionList() {
  const [programs, setPrograms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(5);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [batch, setBatch] = useState(null);
  const [computerPicker, setComputerPicker] = useState(null);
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
        // The existing endpoint supports the complete catalog, so search covers every page.
        const rows = await getAllMasterPrograms({ signal: controller.signal });
        if (!Array.isArray(rows)) throw new Error("รูปแบบข้อมูลรายการโปรแกรมไม่ถูกต้อง");
        if (controller.signal.aborted) return;
        const nextPrograms = rows.map(({ id, program_name, flag, is_expired }) => ({
          programId: id, programName: program_name ?? "-", flag: Number(flag), isExpired: Number(is_expired) === 1,
        }));
        const nextById = new Map(nextPrograms.map((program) => [program.programId, program]));
        setPrograms(nextPrograms);
        setSelectedIds((current) => {
          let lockedFlag;
          return new Set([...current].filter((id) => {
            const program = nextById.get(id);
            if (!program) return false;
            if (lockedFlag === undefined) lockedFlag = program.flag;
            return program.flag === lockedFlag;
          }));
        });
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(error.message || "ไม่สามารถโหลดรายการโปรแกรมได้");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    loadPrograms();
    return () => controller.abort();
  }, [refreshVersion]);

  const filteredPrograms = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return programs.filter((program) => !query || program.programName.toLocaleLowerCase().includes(query));
  }, [programs, search]);
  const selectedPrograms = programs.filter((program) => selectedIds.has(program.programId));
  const programsById = useMemo(() => new Map(programs.map((program) => [program.programId, program])), [programs]);
  const selectedFlag = selectedPrograms[0]?.flag ?? null;
  const activeSelection = selectedPrograms.filter((program) => !program.isExpired);
  const inactiveSelection = selectedPrograms.filter((program) => program.isExpired);
  const validPage = Math.min(page, Math.max(0, Math.ceil(filteredPrograms.length / pageSize) - 1));
  const visiblePrograms = filteredPrograms.slice(validPage * pageSize, (validPage + 1) * pageSize);
  const eligiblePrograms = visiblePrograms.filter((program) => program.flag === selectedFlag);
  const allVisibleSelected = eligiblePrograms.length > 0 && eligiblePrograms.every((program) => selectedIds.has(program.programId));
  const someVisibleSelected = eligiblePrograms.some((program) => selectedIds.has(program.programId));
  const controlsDisabled = isSaving || isLoading || Boolean(loadError);
  const policyDisabled = controlsDisabled || ![0, 1, 2, 3].includes(selectedFlag);

  const toggleProgram = (program) => setSelectedIds((current) => {
    const next = new Set(current);
    if (next.has(program.programId)) next.delete(program.programId);
    else {
      const lockedFlag = programsById.get([...current][0])?.flag;
      if (lockedFlag !== undefined && lockedFlag !== program.flag) return current;
      next.add(program.programId);
    }
    return next;
  });

  const openBatch = (action) => {
    const targetFlag = { allow: 0, require: 1, specific: 2, disallow: 3 }[action];
    if (targetFlag !== undefined && (policyDisabled || selectedFlag === targetFlag)) return;
    const targets = action === "activate" ? inactiveSelection : action === "expire" ? activeSelection : selectedPrograms;
    if (!targets.length || controlsDisabled) return;
    if (action === "specific") {
      setComputerPicker({ programs: [...targets], sourceFlag: selectedFlag });
      return;
    }
    batchIdRef.current += 1;
    setBatch({ id: batchIdRef.current, action, programs: [...targets], permissionContext: { sourceFlag: selectedFlag } });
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
        <Stack direction="row" sx={{ flexWrap: "wrap", alignItems: "center", gap: 1.5, py: 1.5 }}>
          <Stack direction="row" sx={{ alignItems: "center", gap: 1, flexWrap: "wrap", mr: "auto" }}>
            <Typography sx={{ color: COLORS.ink, fontSize: "1rem", fontWeight: 750 }}>เลือกแล้ว {selectedPrograms.length} โปรแกรม</Typography>
            {selectedPrograms.length > 0 && <Button variant="text" disabled={isSaving} onClick={() => setSelectedIds(new Set())} sx={{ minWidth: 0, fontSize: "0.9rem", color: COLORS.muted, textTransform: "none" }}>ยกเลิกการเลือก</Button>}
          </Stack>
          <Stack role="group" aria-label="คำสั่งสำหรับโปรแกรมทั้งหมดที่เลือก" direction="row" sx={{ flexWrap: "wrap", gap: 1, justifyContent: { xs: "flex-start", lg: "flex-end" } }}>
            <Button variant="outlined" disabled={policyDisabled || selectedFlag === 0} onClick={() => openBatch("allow")} sx={actionButtonSx}>อนุญาตทุกเครื่อง</Button>
            <Button variant="outlined" disabled={policyDisabled || selectedFlag === 1} onClick={() => openBatch("require")} sx={actionButtonSx}>บังคับติดตั้งทุกเครื่อง</Button>
            <Button variant="outlined" disabled={policyDisabled || selectedFlag === 2} onClick={() => openBatch("specific")} sx={actionButtonSx}>อนุญาตเฉพาะเครื่อง</Button>
            <Button color="error" variant="outlined" disabled={policyDisabled || selectedFlag === 3} onClick={() => openBatch("disallow")} sx={actionButtonSx}>ไม่อนุญาตให้ใช้งาน</Button>
            <Button variant="contained" disabled={!inactiveSelection.length || controlsDisabled} onClick={() => openBatch("activate")} sx={actionButtonSx}>กลับไปใช้งาน</Button>
            <Button color="error" variant="text" disabled={!activeSelection.length || controlsDisabled} onClick={() => openBatch("expire")}
              sx={{ ...actionButtonSx, bgcolor: COLORS.redSoft }}>ยกเลิกใช้งาน</Button>
          </Stack>
        </Stack>
        <Typography sx={{ mt: 1.8, color: COLORS.text, fontSize: "0.9rem", lineHeight: 1.6 }}>
          {selectedFlag === null ? "เลือกโปรแกรมแรกก่อน จากนั้นจะเลือกเพิ่มได้เฉพาะโปรแกรมที่มีสถานะสิทธิ์เดียวกัน" : `กำลังเลือก: ${STATUS_LABELS[selectedFlag]?.label ?? UNKNOWN_STATUS.label} · โปรแกรมที่มีสถานะสิทธิ์อื่นจะเลือกไม่ได้`}
        </Typography>
        <Typography sx={{ mt: 0.8, mb: 1.5, color: COLORS.muted, fontSize: "0.9rem", lineHeight: 1.6 }}>
          ยกเลิกใช้งานเฉพาะรายการที่ยังใช้งาน และกลับไปใช้งานเฉพาะรายการที่ยกเลิกแล้ว
        </Typography>
        {notice && <Alert severity={notice.severity} onClose={() => setNotice(null)} sx={{ mb: 1.5 }}>{notice.message}</Alert>}
        {loadError && <Alert severity="error" sx={{ mb: 1.5 }} action={<Button color="inherit" onClick={() => setRefreshVersion((version) => version + 1)}>ลองใหม่</Button>}>{loadError}</Alert>}
        {isLoading && <Stack direction="row" role="status" sx={{ alignItems: "center", gap: 1, py: 1, color: COLORS.muted }}><CircularProgress size={18} />กำลังโหลดรายการโปรแกรม...</Stack>}
        <Box sx={{ border: `1px solid ${COLORS.line}`, borderRadius: "8px", overflow: "hidden" }}>
          <Stack direction="row" sx={{ alignItems: "center", px: { xs: 1, sm: 2 }, py: 0.25, bgcolor: "#f5f9ff", borderBottom: `1px solid ${COLORS.line}` }}>
            <Checkbox checked={allVisibleSelected} indeterminate={someVisibleSelected && !allVisibleSelected}
              disabled={controlsDisabled || !eligiblePrograms.length} slotProps={{ input: { "aria-label": "เลือกทั้งหมดที่มีสถานะเดียวกันในหน้านี้" } }}
              onChange={() => setSelectedIds((current) => {
                const lockedFlag = programsById.get([...current][0])?.flag;
                const eligible = visiblePrograms.filter((program) => program.flag === lockedFlag);
                if (!eligible.length) return current;
                const allSelected = eligible.every((program) => current.has(program.programId));
                const next = new Set(current);
                for (const program of eligible) { if (allSelected) next.delete(program.programId); else next.add(program.programId); }
                return next;
              })} sx={{ mr: 1 }} />
            <Typography sx={{ color: COLORS.ink, fontSize: "0.95rem", fontWeight: 700 }}>เลือกทั้งหมดที่มีสถานะเดียวกันในหน้านี้</Typography>
          </Stack>
          {visiblePrograms.map((program) => {
            const status = program.isExpired ? INACTIVE_STATUS : STATUS_LABELS[program.flag] ?? UNKNOWN_STATUS;
            const incompatibleFlag = selectedFlag !== null && selectedFlag !== program.flag;
            return <Box key={program.programId} sx={{ display: "flex", alignItems: "center", gap: { xs: 0.5, sm: 1.7 }, minHeight: 66, px: { xs: 1, sm: 2 }, py: 1, opacity: incompatibleFlag ? 0.45 : 1, bgcolor: selectedIds.has(program.programId) ? COLORS.blueSoft : "#fff", borderBottom: `1px solid ${COLORS.line}`, "&:last-child": { borderBottom: 0 } }}>
              <Checkbox checked={selectedIds.has(program.programId)} disabled={controlsDisabled || incompatibleFlag}
                slotProps={{ input: { "aria-label": `เลือก ${program.programName}` } }}
                onChange={() => toggleProgram(program)} />
              <AppsOutlinedIcon sx={{ color: COLORS.blue, fontSize: 26, flexShrink: 0, display: { xs: "none", sm: "block" } }} />
              <Stack direction={{ xs: "column", sm: "row" }} sx={{ flex: 1, minWidth: 0, alignItems: { xs: "flex-start", sm: "center" }, gap: 1.5 }}>
                <Typography sx={{ flex: 1, minWidth: 0, color: COLORS.ink, fontSize: "1rem", fontWeight: 750, overflowWrap: "anywhere", lineHeight: 1.5 }}>{program.programName}</Typography>
                <Chip label={status.label} size="small" sx={{ maxWidth: "100%", height: "auto", minHeight: 28, color: status.color, bgcolor: status.background, fontWeight: 700, "& .MuiChip-label": { py: 0.4, fontSize: "0.85rem", whiteSpace: "normal", lineHeight: 1.4 } }} />
              </Stack>
            </Box>;
          })}
          {!isLoading && !loadError && !visiblePrograms.length && <Typography sx={{ py: 5, px: 2, textAlign: "center", color: COLORS.muted }}>
            {search.trim() ? "ไม่พบโปรแกรมที่ค้นหา" : "ยังไม่มีโปรแกรมในรายการนี้"}
          </Typography>}
        </Box>
        <TablePagination component="div" count={filteredPrograms.length} page={validPage} rowsPerPage={pageSize}
          onPageChange={(_, nextPage) => setPage(nextPage)} rowsPerPageOptions={[5, 10, 25, 50]}
          onRowsPerPageChange={(event) => { setPageSize(Number(event.target.value)); setPage(0); }}
          labelRowsPerPage="แสดงต่อหน้า" labelDisplayedRows={({ from, to, count }) => `${from}–${to} จาก ${count} โปรแกรม`}
          getItemAriaLabel={(type) => type === "next" ? "หน้าถัดไป" : "หน้าก่อนหน้า"}
          sx={{ color: COLORS.text, "& .MuiTablePagination-toolbar": { flexWrap: "wrap", justifyContent: "flex-end", px: 0, gap: 0.5 }, "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": { fontSize: "0.9rem" }, "& .MuiTablePagination-actions": { ml: 1 } }} />
      </Box>
      {batch && <SpecificProgramsBatchDialog key={batch.id} action={batch.action} programs={batch.programs}
        permissionContext={batch.permissionContext} onClose={() => setBatch(null)} onResult={handleBatchResult} onBusyChange={setIsSaving} />}
      {computerPicker && <MasterProgramComputerPicker onClose={() => setComputerPicker(null)} onChoose={(serialNumbers) => {
        batchIdRef.current += 1;
        setBatch({ id: batchIdRef.current, action: "specific", programs: computerPicker.programs, permissionContext: { sourceFlag: computerPicker.sourceFlag, serialNumbers } });
        setComputerPicker(null);
        setNotice(null);
      }} />}
    </Paper>
  );
}
