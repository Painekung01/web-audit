import { useEffect, useMemo, useState } from "react";
import { Alert, Box, Button, Checkbox, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TablePagination, TextField, Typography } from "@mui/material";
import { getProgramPermissionComputers } from "../../services/computerService";
import { COLORS } from "./programsReportTheme";

export default function MasterProgramComputerPicker({ onClose, onChoose }) {
  const [computers, setComputers] = useState([]);
  const [selectedSerials, setSelectedSerials] = useState(() => new Set());
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setIsLoading(true); setError("");
      try {
        const rows = await getProgramPermissionComputers({ signal: controller.signal });
        if (!Array.isArray(rows)) throw new Error("รูปแบบข้อมูลรายชื่อเครื่องไม่ถูกต้อง");
        if (controller.signal.aborted) return;
        const next = [...new Map(rows.filter((row) => typeof row.serial_no === "string" && row.serial_no.trim())
          .map((row) => [row.serial_no, { serialNo: row.serial_no, name: row.computer_name || row.serial_no }])).values()];
        setComputers(next);
        const valid = new Set(next.map((computer) => computer.serialNo));
        setSelectedSerials((current) => new Set([...current].filter((serial) => valid.has(serial))));
      } catch (loadError) {
        if (!controller.signal.aborted) setError(loadError.message || "ไม่สามารถโหลดรายชื่อเครื่องได้");
      } finally { if (!controller.signal.aborted) setIsLoading(false); }
    }
    load(); return () => controller.abort();
  }, [refreshVersion]);
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return computers.filter((computer) => !query || computer.name.toLocaleLowerCase().includes(query) || computer.serialNo.toLocaleLowerCase().includes(query));
  }, [computers, search]);
  const validPage = Math.min(page, Math.max(0, Math.ceil(filtered.length / 10) - 1));
  return <Dialog data-confirmation-dialog="true" open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="master-computer-picker-title" slotProps={{ paper: { sx: { borderRadius: "14px" } } }}>
    <DialogTitle id="master-computer-picker-title" sx={{ color: COLORS.ink, fontWeight: 800 }}>เลือกเครื่องที่อนุญาต</DialogTitle>
    <DialogContent>
      <Typography sx={{ mb: 1.5, color: COLORS.text }}>เครื่องที่เลือกจะได้รับสิทธิ์ทุกเวอร์ชันของโปรแกรมเดียวกัน โดยมีหน้าต่างยืนยันก่อนบันทึก</Typography>
      <TextField fullWidth size="small" value={search} placeholder="ค้นหาชื่อเครื่องหรือ Serial No." slotProps={{ htmlInput: { "aria-label": "ค้นหาเครื่องที่อนุญาต" } }} onChange={(event) => { setSearch(event.target.value); setPage(0); }} />
      <Typography sx={{ mt: 1.5, color: COLORS.ink, fontWeight: 700 }}>เลือกแล้ว {selectedSerials.size} เครื่อง</Typography>
      {isLoading && <Stack direction="row" sx={{ alignItems: "center", gap: 1, py: 2 }}><CircularProgress size={18} />กำลังโหลดรายชื่อเครื่อง...</Stack>}
      {error && <Alert severity="error" sx={{ mt: 1.5 }} action={<Button color="inherit" onClick={() => setRefreshVersion((version) => version + 1)}>ลองใหม่</Button>}>{error}</Alert>}
      <Box sx={{ mt: 1 }}>
        {filtered.slice(validPage * 10, (validPage + 1) * 10).map((computer) => <Stack key={computer.serialNo} component="label" direction="row" sx={{ alignItems: "center", gap: 1, py: 0.7, minHeight: 54, borderBottom: `1px solid ${COLORS.line}`, "&:last-child": { borderBottom: 0 } }}>
          <Checkbox checked={selectedSerials.has(computer.serialNo)} disabled={isLoading || Boolean(error)} slotProps={{ input: { "aria-label": `อนุญาตเครื่อง ${computer.name}` } }} onChange={() => setSelectedSerials((current) => { const next = new Set(current); if (next.has(computer.serialNo)) next.delete(computer.serialNo); else next.add(computer.serialNo); return next; })} />
          <Typography sx={{ color: COLORS.ink, overflowWrap: "anywhere" }}>{computer.name}</Typography>
        </Stack>)}
        {!isLoading && !error && !filtered.length && <Typography sx={{ py: 3, color: COLORS.muted }}>{search.trim() ? "ไม่พบเครื่องที่ค้นหา" : "ยังไม่มีเครื่องในระบบ"}</Typography>}
      </Box>
      <TablePagination component="div" count={filtered.length} page={validPage} rowsPerPage={10} rowsPerPageOptions={[]} onPageChange={(_, next) => setPage(next)} labelDisplayedRows={({ from, to, count }) => `${from}–${to} จาก ${count} เครื่อง`} />
    </DialogContent>
    <DialogActions sx={{ px: 3, pb: 2 }}>
      <Button onClick={onClose} sx={{ textTransform: "none" }}>ยกเลิก</Button>
      <Button variant="contained" disabled={!selectedSerials.size || isLoading || Boolean(error)} onClick={() => onChoose([...selectedSerials])} sx={{ textTransform: "none" }}>ตรวจสอบก่อนบันทึก</Button>
    </DialogActions>
  </Dialog>;
}
