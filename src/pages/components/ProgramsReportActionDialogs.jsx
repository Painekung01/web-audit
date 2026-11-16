import { useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";
import { removeProgramAudit, revokeProgramPrivilege } from "../../services/auditService";
import { COLORS } from "./programsReportTheme";

export function RemoveProgramAuditDialog({ onConfirm, onClose, open, program }) {
  const [isRemoving, setIsRemoving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const isRequiredProgramAudit = Number(program?.violationType) === 1;
  const isExpiredProgramAudit = Number(program?.violationType) === 4;

  const handleClose = () => {
    if (isRemoving) return;
    setErrorMessage("");
    onClose();
  };

  const handleConfirm = async () => {
    if (!program?.programId || isRemoving) return;

    setIsRemoving(true);
    setErrorMessage("");

    try {
      await removeProgramAudit(program.programId, isRequiredProgramAudit ? 1 : undefined);
      onConfirm();
    } catch (error) {
      setErrorMessage(error.message || "ไม่สามารถถอนรายการออกจาก Audit ได้ กรุณาลองใหม่");
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <Dialog data-confirmation-dialog="true" open={open} onClose={handleClose} maxWidth="xs" fullWidth slotProps={{ paper: { sx: { borderRadius: "14px" } } }}>
      <DialogTitle sx={{ color: COLORS.ink, fontWeight: 800 }}>
        {isRequiredProgramAudit
          ? "ติดตั้งโปรแกรมก่อนลบรายการ"
          : isExpiredProgramAudit
            ? "ลบรายการโปรแกรมที่ยกเลิกใช้งาน"
            : "แจ้งให้ผู้ใช้ถอนโปรแกรมก่อน"}
      </DialogTitle>
      <DialogContent>
        <Typography sx={{ color: COLORS.text, lineHeight: 1.65 }}>
          {isRequiredProgramAudit ? (
            <>ไม่พบโปรแกรมบังคับ <strong>“{program?.programName}”</strong> ในเครื่องที่แจ้งเตือน กรุณาติดตั้งโปรแกรมนี้ก่อนลบออกจากรายการ</>
          ) : isExpiredProgramAudit ? (
            <>โปรแกรม <strong>“{program?.programName}”</strong> ถูกยกเลิกการใช้งานแล้ว ต้องการลบเฉพาะรายการ Audit นี้ใช่หรือไม่?</>
          ) : (
            <>โปรแกรม <strong>“{program?.programName}”</strong> ยังไม่ได้รับอนุญาต กรุณาแจ้งผู้ใช้ของเครื่องที่ตรวจพบให้ถอนการติดตั้งโปรแกรมนี้ก่อน</>
          )}
        </Typography>
        <Box sx={{ mt: 1.5, p: 1.5, borderRadius: "8px", color: "#97414c", bgcolor: COLORS.redSoft, fontSize: 12, lineHeight: 1.55 }}>
          {isRequiredProgramAudit
            ? "การลบจะลบเฉพาะรายการ Audit หากยังไม่ติดตั้งโปรแกรม ระบบจะสร้างรายการนี้ใหม่เมื่อ Agent ส่งข้อมูลรอบถัดไป"
            : isExpiredProgramAudit
              ? "การยืนยันจะลบเฉพาะรายการ Audit เท่านั้น สถานะยกเลิกการใช้งานของโปรแกรมจะไม่เปลี่ยน"
            : "เมื่อยืนยัน ระบบจะถอนรายการนี้ออกจาก Audit เท่านั้น ไม่ได้ถอนโปรแกรมออกจากเครื่อง และไม่สร้างสิทธิ์ใช้งานให้โปรแกรมนี้ หาก Agent ตรวจพบโปรแกรมอีกครั้ง รายการจะกลับมาให้ตรวจสอบใหม่"}
        </Box>
        {errorMessage && (
          <Typography role="alert" sx={{ mt: 1.5, color: "#b42318", fontSize: 13 }}>
            {errorMessage}
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} disabled={isRemoving} sx={{ color: "#56708f", textTransform: "none" }}>
          ยกเลิก
        </Button>
        <Button color="error" variant="contained" onClick={handleConfirm} disabled={isRemoving} sx={{ textTransform: "none" }}>
          {isRemoving ? "กำลังลบรายการ..." : "ยืนยันลบออกจากรายการ"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function RevokePermissionDialog({ onConfirm, onClose, open, target }) {
  const [isRevoking, setIsRevoking] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleClose = () => {
    if (isRevoking) return;
    setErrorMessage("");
    onClose();
  };

  const handleConfirm = async () => {
    const serialNo = target?.computer?.serialNo;

    if (!target?.programId || !serialNo) {
      setErrorMessage("ไม่พบ Serial No. ของเครื่อง จึงยังยกเลิกสิทธิ์ไม่ได้");
      return;
    }

    setIsRevoking(true);
    setErrorMessage("");

    try {
      await revokeProgramPrivilege({ programId: target.programId, serialNo });
      window.dispatchEvent(new Event("program-privilege-revoked"));
      onConfirm();
    } catch (error) {
      setErrorMessage(error.message || "ยกเลิกสิทธิ์ไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      setIsRevoking(false);
    }
  };

  return (
    <Dialog data-confirmation-dialog="true" open={open} onClose={handleClose} maxWidth="xs" fullWidth slotProps={{ paper: { sx: { borderRadius: "14px" } } }}>
      <DialogTitle sx={{ color: COLORS.ink, fontWeight: 800 }}>ยกเลิกสิทธิ์การติดตั้ง</DialogTitle>
      <DialogContent>
        <Typography sx={{ color: COLORS.text }}>
          ยกเลิกสิทธิ์ของ <strong>{target?.computer?.computerName}</strong> สำหรับโปรแกรมนี้ใช่หรือไม่?
        </Typography>
        <Typography sx={{ mt: 1.5, color: COLORS.text, lineHeight: 1.65 }}>
          การยกเลิกสิทธิ์นี้มีผลกับทุกเวอร์ชันของโปรแกรมเดียวกันบนเครื่องที่เลือก แม้กดจากรายการเพียงเวอร์ชันเดียว โดยไม่กระทบสิทธิ์ของเครื่องอื่น
        </Typography>
        <Box sx={{ mt: 1.5, p: 1.5, borderRadius: "8px", color: "#97414c", bgcolor: COLORS.redSoft, fontSize: 12, lineHeight: 1.5 }}>
          การดำเนินการนี้ไม่ถอนการติดตั้งโปรแกรม หากยังพบโปรแกรมในเครื่อง ระบบจะแสดงรายการกลับมาให้ตรวจสอบอีกครั้ง
        </Box>
        {errorMessage && (
          <Typography role="alert" sx={{ mt: 1.5, color: "#b42318", fontSize: 13 }}>
            {errorMessage}
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} disabled={isRevoking} sx={{ color: "#56708f", textTransform: "none" }}>ยกเลิก</Button>
        <Button color="error" variant="contained" onClick={handleConfirm} disabled={isRevoking} sx={{ textTransform: "none" }}>
          {isRevoking ? "กำลังยกเลิก..." : "ยืนยันการยกเลิกสิทธิ์"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
