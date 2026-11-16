import { Box, Button, ButtonBase, Dialog, DialogActions, DialogContent, DialogTitle, Drawer, IconButton, Stack, Typography } from "@mui/material";
import { useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import { COLORS, formatProgramsReportDateTime } from "./programsReportTheme";
import { allowProgramForAllComputers, requireProgramOnAllComputers } from "../../services/auditService";
import ProgramExpirationAction from "./ProgramExpirationAction";

function DecisionCard({ title, detail, danger = false, onClick }) {
  return (
    <ButtonBase
      onClick={onClick}
      sx={{
        display: "flex",
        width: "100%",
        minHeight: 62,
        justifyContent: "space-between",
        alignItems: "center",
        gap: 1.5,
        mt: 1.1,
        px: 1.6,
        py: 1.2,
        border: "1px solid",
        borderColor: danger ? "#f0cbd0" : "#d8e6f6",
        borderRadius: "9px",
        textAlign: "left",
        "&:hover": { borderColor: danger ? "#e6aeb5" : "#8fc0f7", bgcolor: danger ? "#fff8f8" : "#f7fbff" },
      }}
    >
      <Box>
        <Typography sx={{ color: "#24466f", fontSize: 13, fontWeight: 800 }}>{title}</Typography>
        <Typography sx={{ color: "#7a8da7", fontSize: 11, mt: 0.3 }}>{detail}</Typography>
      </Box>
      <Typography component="span" sx={{ color: danger ? COLORS.red : "#2178e7", fontSize: 23, lineHeight: 1 }}>
        ›
      </Typography>
    </ButtonBase>
  );
}

const PREVIEW_COMPUTER_COUNT = 5;

function ProgramComputerPreview({ computers }) {
  const [showAll, setShowAll] = useState(false);
  const remainingComputerCount = computers.length - PREVIEW_COMPUTER_COUNT;
  const visibleComputers = showAll ? computers : computers.slice(0, PREVIEW_COMPUTER_COUNT);

  return (
    <>
      <Box sx={{ mb: remainingComputerCount > 0 ? 1 : 2.6, overflow: "hidden", border: `1px solid ${COLORS.line}`, borderRadius: "9px" }}>
        {visibleComputers.map((computer, index) => (
          <Stack
            key={computer.id}
            direction="row"
            gap={2}
            sx={{
              justifyContent: "space-between",
              alignItems: "center",
              minHeight: 57,
              p: "9px 13px",
              borderTop: index ? "1px solid #e7eef7" : "none",
            }}
          >
            <Box>
              <Typography sx={{ color: "#263f63", fontSize: 13, fontWeight: 800 }}>{computer.computerName}</Typography>
            </Box>
            <Typography sx={{ color: "#7c90aa", fontSize: 11, textAlign: "right" }}>
              {formatProgramsReportDateTime(computer.createdTime)}
            </Typography>
          </Stack>
        ))}
      </Box>

      {remainingComputerCount > 0 && (
        <ButtonBase
          onClick={() => setShowAll((current) => !current)}
          aria-expanded={showAll}
          sx={{
            width: "100%",
            minHeight: 38,
            mb: 2.6,
            border: "1px solid #d8e6f6",
            borderRadius: "8px",
            color: "#2178e7",
            fontSize: 12,
            fontWeight: 800,
            "&:hover": { bgcolor: "#f7fbff", borderColor: "#8fc0f7" },
          }}
        >
          {showAll ? "แสดงน้อยลง" : `ดูเพิ่มอีก +${remainingComputerCount} เครื่อง`}
        </ButtonBase>
      )}
    </>
  );
}

function ProgramDetailsDrawer({
  onAllowAllComputers,
  onRequireAllComputers,
  onChooseSpecificComputers,
  onClose,
  onKeepNotAllowed,
  open,
  program,
}) {
  const [isAllowingAllComputers, setIsAllowingAllComputers] = useState(false);
  const [isAllowAllConfirmOpen, setIsAllowAllConfirmOpen] = useState(false);
  const [allowAllError, setAllowAllError] = useState(null);
  const [isRequireConfirmOpen, setIsRequireConfirmOpen] = useState(false);
  const [isRequiringAllComputers, setIsRequiringAllComputers] = useState(false);
  const [requireError, setRequireError] = useState(null);
  const isRequiredProgramAudit = Number(program?.violationType) === 1;

  const openAllowAllConfirm = () => {
    if (!program || isAllowingAllComputers) return;
    setAllowAllError(null);
    setIsAllowAllConfirmOpen(true);
  };

  const closeAllowAllConfirm = () => {
    if (!isAllowingAllComputers) {
      setIsAllowAllConfirmOpen(false);
    }
  };

  const handleAllowAllComputers = async () => {
    if (!program || isAllowingAllComputers) return;

    setIsAllowingAllComputers(true);
    setAllowAllError(null);

    try {
      await allowProgramForAllComputers(program.programId);
      setIsAllowAllConfirmOpen(false);
      onAllowAllComputers();
    } catch {
      setAllowAllError("ไม่สามารถบันทึกสิทธิ์สำหรับทุกเครื่องได้");
    } finally {
      setIsAllowingAllComputers(false);
    }
  };

  const handleRequireAllComputers = async () => {
    if (!program || isRequiringAllComputers) return;
    setIsRequiringAllComputers(true);
    setRequireError(null);
    try {
      await requireProgramOnAllComputers(program.programId);
      setIsRequireConfirmOpen(false);
      onRequireAllComputers();
    } catch {
      setRequireError("ไม่สามารถบังคับติดตั้งทุกเครื่องได้");
    } finally {
      setIsRequiringAllComputers(false);
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: { sx: { width: { xs: "100%", sm: 530 }, border: "none", boxShadow: "-12px 0 35px rgba(24,48,82,.18)" } },
      }}
    >
      {program && (
        <>
          <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, p: "26px 27px 20px", borderBottom: `1px solid ${COLORS.line}` }}>
            <Box>
              <Typography sx={{ color: COLORS.ink, fontSize: 22, fontWeight: 800, lineHeight: 1.25 }}>
                {program.programName}
              </Typography>
              <Typography sx={{ color: "#7184a0", fontSize: 12, mt: 0.7 }}>
                {isRequiredProgramAudit
                  ? `ไม่พบโปรแกรมบังคับนี้ใน ${program.computers.length} เครื่อง`
                  : `โปรแกรมนี้พบใน ${program.computers.length} เครื่อง และยังไม่ได้รับอนุญาต`}
              </Typography>
            </Box>
            <IconButton aria-label="ปิด" onClick={onClose} sx={{ width: 33, height: 33, borderRadius: "8px", color: "#5f7595", bgcolor: "#f1f6fc" }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
          <Box sx={{ p: "22px 27px 30px", overflow: "auto" }}>
            <Box sx={{ display: "flex", gap: 1.2, mb: 2.3, p: 1.5, borderRadius: "8px", color: "#97414c", bgcolor: COLORS.redSoft, fontSize: 12, lineHeight: 1.5 }}>
              <WarningAmberOutlinedIcon fontSize="small" sx={{ mt: 0.1 }} />
              <Box>
                <Typography component="div" sx={{ color: "#7e2d37", fontWeight: 800, fontSize: 12 }}>
                  {isRequiredProgramAudit ? "ต้องติดตั้งโปรแกรมนี้เพิ่ม" : "โปรแกรมนี้ยังไม่ได้รับอนุญาต"}
                </Typography>
                {isRequiredProgramAudit
                  ? "กรุณาติดตั้งโปรแกรมนี้ในเครื่องที่ระบุก่อนลบออกจากรายการ"
                  : "เลือกสิทธิ์ให้ตรงกับการใช้งานจริงของโปรแกรม"}
              </Box>
            </Box>
            <ProgramComputerPreview key={program.programId} computers={program.computers} />
            <Typography sx={{ color: "#29486f", fontSize: 14, fontWeight: 800, mb: 1.1 }}>
              ต้องการจัดการโปรแกรมนี้อย่างไร?
            </Typography>
            <Typography sx={{ color: "#7689a4", fontSize: 12, lineHeight: 1.5, mb: 1.6 }}>
              {isRequiredProgramAudit
                ? "เมื่อติดตั้งแล้ว Agent จะล้างรายการตรวจสอบนี้ให้อัตโนมัติในรอบถัดไป"
                : "เลือกสิทธิ์ตามการใช้งานจริงของโปรแกรมได้เลย"}
            </Typography>
            {isRequiredProgramAudit ? (
              <DecisionCard
                title="ลบออกจากรายการ"
                detail="ลบหลังติดตั้งโปรแกรมเรียบร้อยแล้ว"
                danger
                onClick={onKeepNotAllowed}
              />
            ) : (
              <>
                <DecisionCard
                  title={isAllowingAllComputers ? "กำลังบันทึก..." : "อนุญาตทุกเครื่อง โดยไม่บังคับติดตั้ง"}
                  detail="ทุกเครื่องใช้โปรแกรมนี้ได้ และไม่ต้องติดตั้งหากไม่จำเป็น"
                  onClick={openAllowAllConfirm}
                />
                {allowAllError && (
                  <Typography sx={{ color: COLORS.red, fontSize: 12, mt: 0.8 }}>{allowAllError}</Typography>
                )}
                <DecisionCard title={isRequiringAllComputers ? "กำลังบันทึก..." : "บังคับติดตั้งทุกเครื่อง"} detail="เครื่องที่ขาดจะแสดงรายการให้ติดตั้งเพิ่ม" onClick={() => { setRequireError(null); setIsRequireConfirmOpen(true); }} />
                {requireError && <Typography sx={{ color: COLORS.red, fontSize: 12, mt: 0.8 }}>{requireError}</Typography>}
                <DecisionCard title="อนุญาตเฉพาะเครื่องที่พบ" detail="เลือกได้จากเครื่องที่ตรวจพบโปรแกรมนี้เท่านั้น" onClick={onChooseSpecificComputers} />
                <DecisionCard title="ลบออกจากรายการ" detail="เก็บรายการไว้เพื่อติดตามการถอนการติดตั้ง" danger onClick={onKeepNotAllowed} />
              </>
            )}
            <ProgramExpirationAction
              variant="decision"
              detail={program.isExpired ? "นำโปรแกรมกลับมาตรวจสอบตามสิทธิ์เดิม" : "ย้ายโปรแกรมไปยังรายการที่ยกเลิกใช้งาน"}
              isExpired={program.isExpired}
              programId={program.programId}
              programName={program.programName}
              onExpired={onClose}
            />
          </Box>

          <Dialog
            data-confirmation-dialog="true"
            open={isAllowAllConfirmOpen}
            onClose={closeAllowAllConfirm}
            aria-labelledby="allow-all-computers-confirm-title"
            PaperProps={{ sx: { width: "min(440px, calc(100% - 32px))", borderRadius: "12px" } }}
          >
            <DialogTitle id="allow-all-computers-confirm-title" sx={{ color: COLORS.ink, fontSize: 18, fontWeight: 800, pb: 1 }}>
              ยืนยันการอนุญาตทุกเครื่อง
            </DialogTitle>
            <DialogContent>
              <Typography sx={{ color: "#2a466d", fontSize: 13, lineHeight: 1.65 }}>
                ทุกเครื่องสามารถใช้งานโปรแกรมที่เลือกได้ โดยไม่บังคับให้ติดตั้ง
              </Typography>
              <Typography sx={{ mt: 1.5, color: COLORS.text, lineHeight: 1.65 }}>
                คำสั่งนี้มีผลกับทุกเวอร์ชันของโปรแกรมเดียวกัน แม้เลือกเพียงเวอร์ชันเดียว เวอร์ชันอื่นในกลุ่มเดียวกันก็จะได้รับผลด้วย
              </Typography>
              <Box sx={{ mt: 1.5, p: 1.3, borderRadius: "8px", bgcolor: "#fff5f5", color: "#8b3741" }}>
                <Typography sx={{ fontSize: 12, lineHeight: 1.6, fontWeight: 700 }}>
                  รายการ Audit ของโปรแกรมนี้จะถูกปิดและหายจากคิวตรวจสอบทั้งหมด
                </Typography>
                <Typography sx={{ mt: 0.35, fontSize: 11.5, lineHeight: 1.55 }}>
                  หากกดโดยไม่ตั้งใจ ระบบไม่สามารถคืนรายการ Audit เดิมกลับมาให้อัตโนมัติได้
                </Typography>
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5, gap: 0.7 }}>
              <Button onClick={closeAllowAllConfirm} disabled={isAllowingAllComputers} sx={{ color: "#607895", fontWeight: 800 }}>
                ยกเลิก
              </Button>
              <Button
                variant="contained"
                onClick={handleAllowAllComputers}
                disabled={isAllowingAllComputers}
                sx={{ bgcolor: "#2178e7", fontWeight: 800, boxShadow: "none", "&:hover": { bgcolor: "#1767c9", boxShadow: "none" } }}
              >
                {isAllowingAllComputers ? "กำลังบันทึก..." : "ยืนยันการอนุญาต"}
              </Button>
            </DialogActions>
          </Dialog>
          <Dialog data-confirmation-dialog="true" open={isRequireConfirmOpen} onClose={() => !isRequiringAllComputers && setIsRequireConfirmOpen(false)} maxWidth="xs" fullWidth>
            <DialogTitle sx={{ color: COLORS.ink, fontSize: 18, fontWeight: 800 }}>ยืนยันบังคับติดตั้งทุกเครื่อง</DialogTitle>
            <DialogContent>
              <Typography sx={{ color: "#2a466d", fontSize: 13, lineHeight: 1.65 }}>คำสั่งนี้กำหนดให้ทุกเครื่องต้องติดตั้งโปรแกรมที่เลือก เครื่องที่ขาดจะแสดงรายการให้ติดตั้งเพิ่มเมื่อ Agent ส่งข้อมูลครั้งถัดไป โดยระบบไม่ได้สั่งติดตั้งอัตโนมัติ</Typography>
              <Typography sx={{ mt: 1.5, color: COLORS.text, lineHeight: 1.65 }}>
                คำสั่งนี้มีผลกับทุกเวอร์ชันของโปรแกรมเดียวกัน แม้เลือกเพียงเวอร์ชันเดียว เวอร์ชันอื่นในกลุ่มเดียวกันก็จะได้รับผลด้วย
              </Typography>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5, gap: 0.7 }}>
              <Button onClick={() => setIsRequireConfirmOpen(false)} disabled={isRequiringAllComputers} sx={{ color: "#607895", fontWeight: 800 }}>ยกเลิก</Button>
              <Button variant="contained" onClick={handleRequireAllComputers} disabled={isRequiringAllComputers} sx={{ fontWeight: 800 }}>{isRequiringAllComputers ? "กำลังบันทึก..." : "ยืนยันบังคับติดตั้ง"}</Button>
            </DialogActions>
          </Dialog>
        </>
      )}
    </Drawer>
  );
}

export default ProgramDetailsDrawer;
