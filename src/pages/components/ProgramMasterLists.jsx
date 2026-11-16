import { useEffect, useState } from "react";
import { Box, Chip, Paper, Stack, TablePagination, Typography } from "@mui/material";
import { getAllMasterPrograms, getExpiredMasterPrograms, getTotalMasterPrograms } from "../../services/auditService";
import ProgramExpirationAction from "./ProgramExpirationAction";
import { COLORS, PANEL_SX } from "./programsReportTheme";

const FLAG_LABELS = {
  0: { label: "ใช้ได้ทุกเครื่อง · ไม่บังคับติดตั้ง", color: COLORS.green, background: COLORS.greenSoft },
  1: { label: "บังคับติดตั้งทุกเครื่อง", color: "#146bda", background: COLORS.blueSoft },
  2: { label: "ใช้ได้เฉพาะเครื่อง", color: "#146bda", background: COLORS.blueSoft },
  3: { label: "ต้องตรวจสอบ", color: "#bd3845", background: COLORS.redSoft },
};

function getProgramStatus(program) {
  if (Number(program.is_expired) === 1) {
    return { label: "ยกเลิกใช้งาน", color: "#8a5b00", background: "#fff4d8" };
  }

  return FLAG_LABELS[Number(program.flag)] ?? {
    label: "ไม่ระบุสถานะ",
    color: "#5a6f8d",
    background: "#edf2f8",
  };
}

function ProgramMasterList({ emptyText, loadPrograms, loadTotal, paginate = false, showStatus = true, subtitle, title }) {
  const [programs, setPrograms] = useState(null);
  const [programTotal, setProgramTotal] = useState(null);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const options = paginate
          ? { limit: rowsPerPage, offset: page * rowsPerPage, signal: controller.signal }
          : { signal: controller.signal };
        const [rows, totalData] = await Promise.all([
          loadPrograms(options),
          paginate ? loadTotal({ signal: controller.signal }) : Promise.resolve(null),
        ]);
        setPrograms(Array.isArray(rows) ? rows : []);
        if (paginate) {
          const total = Number(totalData?.total);
          setProgramTotal(Number.isFinite(total) && total >= 0 ? total : rows.length);
        }
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setPrograms([]);
          if (paginate) setProgramTotal(0);
          setError(requestError.message || "ไม่สามารถโหลดรายการโปรแกรมได้");
        }
      }
    }

    load();

    const handleProgramStatusChanged = () => {
      load();
    };
    window.addEventListener("program-status-changed", handleProgramStatusChanged);

    return () => {
      window.removeEventListener("program-status-changed", handleProgramStatusChanged);
      controller.abort();
    };
  }, [loadPrograms, loadTotal, page, paginate, rowsPerPage]);

  const isLoading = programs === null;
  const displayedTotal = paginate ? (programTotal ?? programs?.length ?? 0) : programs?.length ?? 0;

  return (
    <Paper elevation={0} sx={{ ...PANEL_SX, overflow: "hidden" }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1}
        sx={{ alignItems: { xs: "flex-start", sm: "center" }, justifyContent: "space-between", p: "20px 22px 16px" }}
      >
        <Box>
          <Typography sx={{ color: COLORS.ink, fontSize: 18, fontWeight: 800 }}>{title}</Typography>
          {subtitle && <Typography sx={{ color: "#7588a4", fontSize: 12, mt: 0.35 }}>{subtitle}</Typography>}
        </Box>
        <Chip
          label={isLoading ? "กำลังโหลด..." : `${displayedTotal} โปรแกรม`}
          size="small"
          sx={{ color: "#146bda", bgcolor: COLORS.blueSoft, fontSize: 11, fontWeight: 800 }}
        />
      </Stack>

      {isLoading ? (
        <Box sx={{ p: "40px 22px", color: "#7588a4", fontSize: 13 }}>กำลังโหลดรายการโปรแกรม...</Box>
      ) : programs.length === 0 ? (
        <Box sx={{ p: "60px 20px", color: "#6c819e", textAlign: "center" }}>
          <Typography sx={{ color: "#27486f", fontSize: 16, fontWeight: 800, mb: 0.7 }}>{emptyText}</Typography>
          {error && <Typography sx={{ color: "#b42318", fontSize: 12 }}>{error}</Typography>}
        </Box>
      ) : (
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }, gap: 1.9, p: "0 22px 22px" }}>
          {programs.map((program) => {
            const status = getProgramStatus(program);

            return (
              <Paper
                key={program.id}
                variant="outlined"
                sx={{ p: "17px", borderColor: "#dce8f6", borderRadius: "10px", boxShadow: "none" }}
              >
                <Stack direction="row" spacing={1.25} sx={{ alignItems: "flex-start", justifyContent: "space-between" }}>
                  <Typography sx={{ flex: "1 1 0", minWidth: 0, color: "#263f63", fontSize: 14, fontWeight: 800, lineHeight: 1.45, overflowWrap: "anywhere", wordBreak: "break-word" }}>
                    {program.program_name ?? "-"}
                  </Typography>
                  {showStatus && (
                    <Chip
                      label={status.label}
                      size="small"
                      sx={{ flexShrink: 0, color: status.color, bgcolor: status.background, fontSize: 10, fontWeight: 800 }}
                    />
                  )}
                </Stack>
                <Box sx={{ mt: 1.5 }}>
                  <ProgramExpirationAction
                    programId={program.id}
                    programName={program.program_name}
                    isExpired={program.is_expired}
                  />
                </Box>
              </Paper>
            );
          })}
        </Box>
      )}
      {paginate && !isLoading && displayedTotal > 0 && (
        <TablePagination
          component="div"
          count={displayedTotal}
          page={page}
          onPageChange={(_, nextPage) => setPage(nextPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(Number(event.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
          labelRowsPerPage="แสดงต่อหน้า:"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} จาก ${count}`}
          showFirstButton
          showLastButton
          sx={{
            borderTop: "1px solid #e4edf7",
            color: "#58708f",
            px: { xs: 1, sm: 2 },
            "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": {
              color: "#58708f",
              fontSize: 12,
              fontWeight: 700,
            },
            "& .MuiTablePagination-select": { fontSize: 12, fontWeight: 700 },
          }}
        />
      )}
    </Paper>
  );
}

export function MasterProgramsList() {
  return (
    <ProgramMasterList
      title="โปรแกรมทั้งหมดใน Program Master"
      subtitle="รวมทุกโปรแกรมในตาราง program_master ทั้งที่ยังใช้งานและยกเลิกใช้งานแล้ว"
      emptyText="ยังไม่มีโปรแกรมใน Program Master"
      loadPrograms={getAllMasterPrograms}
      loadTotal={getTotalMasterPrograms}
      paginate
    />
  );
}

export function ExpiredProgramsList() {
  return (
    <ProgramMasterList
      title="โปรแกรมที่ยกเลิกใช้งาน"
      emptyText="ยังไม่มีโปรแกรมที่ยกเลิกใช้งาน"
      loadPrograms={getExpiredMasterPrograms}
      showStatus={false}
    />
  );
}
