import { useEffect, useState } from "react";
import { Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Paper, Stack, Typography } from "@mui/material";
import RestartAltOutlinedIcon from "@mui/icons-material/RestartAltOutlined";
import DoneAllOutlinedIcon from "@mui/icons-material/DoneAllOutlined";
import {
  allowProgramForAllComputers,
  getAllComputersProgramReports,
  getRequiredInstallPrograms,
  revokeProgramForAllComputers,
  revokeProgramForSpecificComputers,
  requireProgramOnAllComputers,
} from "../../services/auditService";
import ProgramExpirationAction from "./ProgramExpirationAction";
import { COLORS, PANEL_SX } from "./programsReportTheme";

function EmptyState({ text }) {
  return (
    <Box sx={{ p: "60px 20px", color: "#6c819e", textAlign: "center" }}>
      <Typography sx={{ color: "#27486f", fontSize: 16, fontWeight: 800, mb: 0.7 }}>{text}</Typography>
    </Box>
  );
}

function RevokeAllComputersAction({ programId, programName, specificComputers = false }) {
  const [open, setOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const actionTitle = specificComputers ? "ยกเลิกสิทธิ์รายเครื่องทั้งหมด" : "ยกเลิกสิทธิ์ทุกเครื่อง";

  const handleClose = () => {
    if (isSaving) return;
    setErrorMessage("");
    setOpen(false);
  };

  const handleConfirm = async () => {
    if (isSaving) return;

    setIsSaving(true);
    setErrorMessage("");

    try {
      await (specificComputers ? revokeProgramForSpecificComputers : revokeProgramForAllComputers)(programId);
      window.dispatchEvent(new Event("program-status-changed"));
      setOpen(false);
    } catch (error) {
      setErrorMessage(error.message || `ไม่สามารถ${actionTitle}ได้ กรุณาลองใหม่`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Button
        size="small"
        color="error"
        variant="contained"
        startIcon={<RestartAltOutlinedIcon fontSize="small" />}
        onClick={() => setOpen(true)}
        sx={{ flex: specificComputers ? "0 0 auto" : "1 1 0", minWidth: 0, minHeight: 34, px: specificComputers ? 1.75 : 1.35, borderRadius: "7px", fontSize: 11, fontWeight: 800, textTransform: "none", whiteSpace: "nowrap", boxShadow: "none", "&:hover": { boxShadow: "none" } }}
      >
        {actionTitle}
      </Button>

      <Dialog data-confirmation-dialog="true" open={open} onClose={handleClose} maxWidth="xs" fullWidth slotProps={{ paper: { sx: { borderRadius: "14px" } } }}>
        <DialogTitle sx={{ color: "#263f63", fontWeight: 800 }}>{actionTitle}</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: "#405a7b", lineHeight: 1.65 }}>
            ต้องการ{actionTitle}ของ <strong>{programName}</strong> ใช่หรือไม่?
          </Typography>
          {specificComputers && (
            <Typography sx={{ color: "#b42318", fontSize: 12, mt: 1 }}>
              สิทธิ์รายเครื่องทั้งหมดของโปรแกรมนี้จะถูกลบ แม้เหลือ 0 เครื่องก็ยกเลิกได้ โดยไม่กระทบสิทธิ์ของโปรแกรมอื่น และไม่ใช่การถอนโปรแกรมออกจากเครื่อง
            </Typography>
          )}
          <Typography sx={{ color: "#7c8ea7", fontSize: 12, mt: 1 }}>
            โปรแกรมจะกลับเป็นรายการที่ไม่อนุญาต และเครื่องที่ยังพบโปรแกรมนี้จะกลับเข้าสู่คิวตรวจสอบเมื่อ Agent ส่งข้อมูลรอบถัดไป
          </Typography>
          {errorMessage && <Typography role="alert" sx={{ color: "#b42318", fontSize: 12, mt: 1.5 }}>{errorMessage}</Typography>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleClose} disabled={isSaving} sx={{ color: "#56708f", textTransform: "none" }}>ยกเลิก</Button>
          <Button color="error" variant="contained" onClick={handleConfirm} disabled={isSaving} sx={{ textTransform: "none" }}>
            {isSaving ? "กำลังบันทึก..." : "ยืนยันการยกเลิกสิทธิ์"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

function AllowAllComputersAction({ programId, programName }) {
  const [open, setOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleOpen = () => {
    if (isSaving) return;
    setErrorMessage("");
    setOpen(true);
  };

  const handleClose = () => {
    if (isSaving) return;
    setErrorMessage("");
    setOpen(false);
  };

  const handleConfirm = async () => {
    if (isSaving) return;

    setIsSaving(true);
    setErrorMessage("");

    try {
      await allowProgramForAllComputers(programId);
      window.dispatchEvent(new Event("program-status-changed"));
      setOpen(false);
    } catch (error) {
      setErrorMessage(error.message || "ไม่สามารถอนุญาตทุกเครื่องได้ กรุณาลองใหม่");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Button
        size="small"
        color="primary"
        variant="contained"
        startIcon={<DoneAllOutlinedIcon fontSize="small" />}
        onClick={handleOpen}
        disabled={isSaving}
        sx={{ flex: "0 0 auto", minWidth: 0, minHeight: 34, px: 1.75, borderRadius: "7px", fontSize: 11, fontWeight: 800, textTransform: "none", whiteSpace: "nowrap", boxShadow: "none", "&:hover": { boxShadow: "none" } }}
      >
        อนุญาตทุกเครื่อง
      </Button>

      <Dialog data-confirmation-dialog="true" open={open} onClose={handleClose} maxWidth="xs" fullWidth slotProps={{ paper: { sx: { borderRadius: "14px" } } }}>
        <DialogTitle sx={{ color: "#263f63", fontWeight: 800 }}>ยืนยันการอนุญาตทุกเครื่อง</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: "#405a7b", lineHeight: 1.65 }}>
            ต้องการอนุญาตให้ทุกเครื่องใช้งาน <strong>{programName}</strong> โดยไม่บังคับให้ติดตั้ง ใช่หรือไม่?
          </Typography>
          <Typography sx={{ color: "#b45309", fontSize: 12, mt: 1 }}>
            คำสั่งนี้มีผลกับทุกเครื่องในระบบ ไม่ใช่เฉพาะเครื่องที่แสดงในรายการ
          </Typography>
          <Typography sx={{ color: "#b42318", fontSize: 12, mt: 1 }}>
            เมื่อยืนยัน ระบบจะลบสิทธิ์รายเครื่องเดิมและรายการ Audit ทั้งหมดของโปรแกรมนี้ แล้วเปลี่ยนเป็นโปรแกรมที่ใช้ได้ทุกเครื่องโดยไม่บังคับติดตั้ง โดยไม่กระทบโปรแกรมอื่น
          </Typography>
          {errorMessage && <Typography role="alert" sx={{ color: "#b42318", fontSize: 12, mt: 1.5 }}>{errorMessage}</Typography>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleClose} disabled={isSaving} sx={{ color: "#56708f", textTransform: "none" }}>กลับ</Button>
          <Button color="primary" variant="contained" onClick={handleConfirm} disabled={isSaving} sx={{ textTransform: "none" }}>
            {isSaving ? "กำลังบันทึก..." : "ยืนยันอนุญาตทุกเครื่อง"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

function normalizeAllComputerPrograms(programs) {
  return programs.map(({ id, program_name }) => ({
    programId: id,
    programName: program_name ?? "-",
  }));
}

function RequireAllComputersAction({ programId, programName }) {
  const [open, setOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const close = () => { if (!isSaving) { setOpen(false); setErrorMessage(""); } };
  const confirm = async () => {
    setIsSaving(true);
    setErrorMessage("");
    try {
      await requireProgramOnAllComputers(programId);
      window.dispatchEvent(new Event("program-status-changed"));
      setOpen(false);
    } catch (error) {
      setErrorMessage(error.message || "ไม่สามารถบังคับติดตั้งทุกเครื่องได้ กรุณาลองใหม่");
    } finally {
      setIsSaving(false);
    }
  };
  return <>
    <Button size="small" variant="outlined" onClick={() => setOpen(true)} disabled={isSaving}
      sx={{ flex: "0 0 auto", minWidth: 0, minHeight: 34, px: 1.4, borderRadius: "7px", fontSize: 11, fontWeight: 800, textTransform: "none", whiteSpace: "nowrap" }}>
      บังคับติดตั้งทุกเครื่อง
    </Button>
    <Dialog data-confirmation-dialog="true" open={open} onClose={close} maxWidth="xs" fullWidth slotProps={{ paper: { sx: { borderRadius: "14px" } } }}>
      <DialogTitle sx={{ color: "#263f63", fontWeight: 800 }}>ยืนยันบังคับติดตั้งทุกเครื่อง</DialogTitle>
      <DialogContent>
        <Typography sx={{ color: "#405a7b", lineHeight: 1.65 }}>ต้องการกำหนดให้ทุกเครื่องติดตั้ง <strong>{programName}</strong> ใช่หรือไม่?</Typography>
        <Typography sx={{ color: "#b45309", fontSize: 12, mt: 1 }}>คำสั่งนี้มีผลกับทุกเครื่อง ระบบจะไม่สั่งติดตั้งอัตโนมัติ เครื่องที่ขาดโปรแกรมจะมีรายการให้ติดตั้งเพิ่มเมื่อ Agent ส่งข้อมูลรอบถัดไป</Typography>
        <Typography sx={{ color: "#b42318", fontSize: 12, mt: 1 }}>ระบบจะลบสิทธิ์รายเครื่องและ Audit เดิมของโปรแกรมนี้</Typography>
        {errorMessage && <Typography role="alert" sx={{ color: "#b42318", fontSize: 12, mt: 1.5 }}>{errorMessage}</Typography>}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={close} disabled={isSaving} sx={{ color: "#56708f", textTransform: "none" }}>ยกเลิก</Button>
        <Button variant="contained" onClick={confirm} disabled={isSaving} sx={{ textTransform: "none" }}>{isSaving ? "กำลังบันทึก..." : "ยืนยันบังคับติดตั้ง"}</Button>
      </DialogActions>
    </Dialog>
  </>;
}

export function AllComputersProgramList({ programs, requiredInstall = false }) {
  const [apiPrograms, setApiPrograms] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPrograms() {
      try {
        const rows = requiredInstall
          ? await getRequiredInstallPrograms({ signal: controller.signal })
          : await getAllComputersProgramReports({ signal: controller.signal });
        if (Array.isArray(rows)) {
          setApiPrograms(normalizeAllComputerPrograms(rows));
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          setApiPrograms([]);
        }
      }
    }

    loadPrograms();

    const handleProgramStatusChanged = () => {
      loadPrograms();
    };
    window.addEventListener("program-status-changed", handleProgramStatusChanged);

    return () => {
      window.removeEventListener("program-status-changed", handleProgramStatusChanged);
      controller.abort();
    };
  }, [requiredInstall]);

  const displayedPrograms = apiPrograms ?? programs;

  return (
    <Paper elevation={0} sx={{ ...PANEL_SX, overflow: "hidden" }}>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", p: "20px 22px 16px" }}>
        <Box>
          <Typography sx={{ color: COLORS.ink, fontSize: 18, fontWeight: 800 }}>รายการโปรแกรม</Typography>
          <Typography sx={{ color: "#7588a4", fontSize: 12, mt: 0.3 }}>{requiredInstall ? "บังคับติดตั้งในทุกเครื่อง" : "ใช้ได้ทุกเครื่องโดยไม่บังคับติดตั้ง"}</Typography>
        </Box>
        <Chip label={`${displayedPrograms.length} โปรแกรม`} size="small" sx={{ color: COLORS.green, bgcolor: COLORS.greenSoft, fontSize: 11, fontWeight: 800 }} />
      </Stack>
      {displayedPrograms.length === 0 ? (
        <EmptyState text="ยังไม่มีโปรแกรมในรายการนี้" />
      ) : (
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }, gap: 1.9, p: "0 22px 22px" }}>
          {displayedPrograms.map((program) => (
            <Paper key={program.programId} variant="outlined" sx={{ p: "17px", borderColor: "#dce8f6", borderRadius: "10px", boxShadow: "none" }}>
              <Typography
                sx={{
                  minWidth: 0,
                  color: "#263f63",
                  fontSize: 14,
                  fontWeight: 800,
                  lineHeight: 1.45,
                  overflowWrap: "anywhere",
                  wordBreak: "break-word",
                }}
              >
                {program.programName}
              </Typography>
              <Stack direction={{ xs: "column", lg: "row" }} spacing={1} sx={{ mt: 1.5, pt: 1.4, borderTop: "1px solid #e6eef8", flexWrap: "wrap" }}>
                {requiredInstall
                  ? <AllowAllComputersAction programId={program.programId} programName={program.programName} />
                  : <RequireAllComputersAction programId={program.programId} programName={program.programName} />}
                <RevokeAllComputersAction programId={program.programId} programName={program.programName} />
                <ProgramExpirationAction fullWidth programId={program.programId} programName={program.programName} />
              </Stack>
            </Paper>
          ))}
        </Box>
      )}
    </Paper>
  );
}

export { default as SpecificComputersProgramList } from "./SpecificComputersProgramList";
