import { useRef, useState } from "react";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";
import {
  activateProgram, allowProgramForAllComputers, expireProgram, insertProgramPrivilegesByComputer,
  requireProgramOnAllComputers, revokeProgramForAllComputers, revokeProgramForSpecificComputers,
} from "../../services/auditService";
import { runSpecificProgramBatch } from "./specificProgramBatch";
import { COLORS } from "./programsReportTheme";

const ACTIONS = {
  specific: {
    title: "อนุญาตเฉพาะเครื่อง", color: "primary",
    execute: (programId, context) => insertProgramPrivilegesByComputer({ programId, serialNo: context.serialNumbers }),
    description: "กำหนดโปรแกรมที่เลือกให้ใช้ได้เฉพาะเครื่อง และเพิ่มสิทธิ์ให้เครื่องที่เลือกไว้",
    effect: "สิทธิ์จะครอบคลุมทุกเวอร์ชันของโปรแกรมเดียวกัน โดยใช้เงื่อนไขตรวจสอบสิทธิ์และ Audit เดิม",
  },
  disallow: {
    title: "ไม่อนุญาตให้ใช้งาน", color: "error",
    execute: (programId, context) => context.sourceFlag === 2
      ? revokeProgramForSpecificComputers(programId) : revokeProgramForAllComputers(programId),
    description: "เปลี่ยนโปรแกรมที่เลือกเป็นโปรแกรมที่ไม่อนุญาตให้ใช้งาน",
    effect: "หากเดิมเป็นสิทธิ์รายเครื่อง สิทธิ์ของโปรแกรมจะถูกยกเลิกทั้งหมด ส่วน Audit จะจัดการตามคำสั่งยกเลิกสิทธิ์เดิม โดยไม่ถอนการติดตั้งโปรแกรม",
  },
  activate: {
    title: "กลับไปใช้งาน", color: "primary", execute: activateProgram,
    description: "นำโปรแกรมที่เลือกกลับไปใช้งาน โดยใช้สิทธิ์การใช้งานเดิมของโปรแกรม",
    effect: "ระบบจะตรวจและปรับรายการ Audit ตามสิทธิ์เดิม ไม่ได้ติดตั้งโปรแกรมให้เครื่องโดยอัตโนมัติ",
  },
  revokeAll: {
    title: "ยกเลิกสิทธิ์ทุกเครื่อง", color: "error", execute: revokeProgramForAllComputers,
    description: "ยกเลิกการอนุญาตใช้งานโปรแกรมที่เลือกสำหรับทุกเครื่อง และเปลี่ยนเป็นโปรแกรมที่ไม่อนุญาตให้ใช้งาน",
    effect: "รายการ Audit ที่ให้ติดตั้งเพิ่มจะถูกลบ หาก Agent ตรวจพบโปรแกรมอีกครั้ง ระบบจะตรวจตามนโยบายใหม่ โดยไม่ถอนการติดตั้งโปรแกรมออกจากเครื่อง",
  },
  revoke: {
    title: "ยกเลิกสิทธิ์รายเครื่องทั้งหมด", color: "error", execute: revokeProgramForSpecificComputers,
    description: "ลบสิทธิ์รายเครื่องทั้งหมดของโปรแกรมที่เลือก และเปลี่ยนเป็นโปรแกรมที่ไม่อนุญาตให้ใช้งาน แม้มี 0 เครื่องก็ยกเลิกได้",
    effect: "Audit ที่มีอยู่จะเปลี่ยนเป็นรายการไม่อนุญาตตามเงื่อนไขเดิม โดยไม่ถอนการติดตั้งโปรแกรมออกจากเครื่อง",
  },
  allow: {
    title: "อนุญาตทุกเครื่อง", color: "primary", execute: allowProgramForAllComputers,
    description: "ทุกเครื่องสามารถใช้งานโปรแกรมที่เลือกได้ โดยไม่บังคับให้ติดตั้ง",
    effect: "สิทธิ์รายเครื่องเดิมและ Audit ของโปรแกรมที่เลือกจะถูกลบ คำสั่งนี้มีผลกับทุกเครื่องในระบบ",
  },
  require: {
    title: "บังคับติดตั้งทุกเครื่อง", color: "primary", execute: requireProgramOnAllComputers,
    description: "กำหนดให้ทุกเครื่องต้องติดตั้งโปรแกรมที่เลือก โดยไม่ได้สั่งติดตั้งให้อัตโนมัติ",
    effect: "สิทธิ์รายเครื่องและ Audit เดิมจะถูกลบ เครื่องที่ขาดโปรแกรมจะมีรายการให้ติดตั้งเพิ่มเมื่อ Agent ส่งข้อมูลตามเงื่อนไขเดิม",
  },
  expire: {
    title: "ยกเลิกใช้งาน", color: "error", execute: expireProgram,
    description: "ยกเลิกใช้งานโปรแกรมที่เลือก และย้ายไปยังหน้าโปรแกรมที่ยกเลิกใช้งาน โดยคงนโยบายสิทธิ์เดิมไว้",
    effect: "Audit จะเปลี่ยนเป็นรายการยกเลิกการใช้งานตามเงื่อนไขเดิม โดยไม่ถอนการติดตั้งโปรแกรมออกจากเครื่อง",
  },
};

export default function SpecificProgramsBatchDialog({ action, programs, onClose, onResult, onBusyChange, permissionContext = {} }) {
  const [isSaving, setIsSaving] = useState(false);
  const [completed, setCompleted] = useState(0);
  const [failures, setFailures] = useState([]);
  const runningRef = useRef(false);
  // Successful programs are never re-submitted if the user retries failures.
  const pendingRef = useRef(programs);
  const definition = ACTIONS[action];

  const handleConfirm = async () => {
    if (runningRef.current || !pendingRef.current.length || (action === "specific" && !permissionContext.serialNumbers?.length)) return;
    runningRef.current = true;
    setIsSaving(true);
    onBusyChange(true);
    setFailures([]);
    try {
      const result = await runSpecificProgramBatch(pendingRef.current, (programId) => definition.execute(programId, permissionContext), setCompleted);
      pendingRef.current = result.failed.map(({ program }) => program);
      setFailures(result.failed);
      onResult(result);
      if (!result.failed.length) onClose();
    } finally {
      runningRef.current = false;
      setIsSaving(false);
      onBusyChange(false);
    }
  };

  return (
    <Dialog data-confirmation-dialog="true" open onClose={() => { if (!runningRef.current) onClose(); }} maxWidth="sm" fullWidth
      slotProps={{ paper: { sx: { borderRadius: "14px" } } }} aria-labelledby="specific-batch-title">
      <DialogTitle id="specific-batch-title" sx={{ color: COLORS.ink, fontWeight: 800 }}>
        ยืนยัน{definition.title}
      </DialogTitle>
      <DialogContent>
        <Typography sx={{ color: COLORS.text, lineHeight: 1.65 }}>{definition.description}</Typography>
        <Typography sx={{ my: 1.5, color: COLORS.ink, fontWeight: 700 }}>เลือกไว้ {programs.length} รายการ</Typography>
        {action === "specific" && <Typography sx={{ mb: 1.5, color: COLORS.text }}>เครื่องที่เลือก {permissionContext.serialNumbers?.length ?? 0} เครื่อง</Typography>}
        <Alert severity="info" sx={{ mb: 1.5 }}>
          คำสั่งนี้มีผลกับทุกเวอร์ชันของโปรแกรมเดียวกัน แม้เลือกเพียงเวอร์ชันเดียว เวอร์ชันอื่นในกลุ่มเดียวกันก็จะได้รับผลด้วย
        </Alert>
        <Alert severity="warning" sx={{ mb: 1.5 }}>{definition.effect}</Alert>
        {["allow", "require", "specific"].includes(action) && programs.some((program) => program.isExpired) && (
          <Alert severity="info" sx={{ mb: 1.5 }}>คำสั่งอนุญาตนี้จะนำโปรแกรมที่ยกเลิกไว้กลับมาใช้งานด้วย</Alert>
        )}
        <Typography sx={{ color: COLORS.muted, fontSize: "0.95rem" }}>
          ไม่กระทบโปรแกรมอื่นที่เป็นคนละกลุ่ม
        </Typography>
        {isSaving && <Typography role="status" sx={{ mt: 1.5 }}>กำลังดำเนินการ สำเร็จแล้ว {completed} โปรแกรม</Typography>}
        {failures.length > 0 && <Alert severity="error" sx={{ mt: 2 }}>
          <Typography sx={{ fontWeight: 700 }}>ยังไม่สำเร็จ {failures.length} โปรแกรม รายการที่สำเร็จแล้วจะไม่ถูกส่งซ้ำ</Typography>
          {failures.map(({ program, message }) => <Typography key={program.programId} sx={{ mt: 0.5, overflowWrap: "anywhere" }}>{program.programName}: {message}</Typography>)}
        </Alert>}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={isSaving} sx={{ color: COLORS.muted, textTransform: "none" }}>{failures.length ? "ปิด" : "ยกเลิก"}</Button>
        <Button variant="contained" color={definition.color} disabled={isSaving || (action === "specific" && !permissionContext.serialNumbers?.length)} onClick={handleConfirm} sx={{ textTransform: "none" }}>
          {isSaving ? "กำลังบันทึก..." : failures.length ? "ลองใหม่เฉพาะรายการที่ไม่สำเร็จ" : `ยืนยัน${definition.title}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
