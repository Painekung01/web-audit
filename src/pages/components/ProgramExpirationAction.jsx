import { useState } from "react";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import RestartAltOutlinedIcon from "@mui/icons-material/RestartAltOutlined";
import { Box, Button, ButtonBase, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";
import { activateProgram, expireProgram } from "../../services/auditService";

export default function ProgramExpirationAction({ detail, fullWidth = false, isExpired, onExpired, programId, variant = "button" }) {
  const [open, setOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const isInactive = Number(isExpired) === 1;
  const actionTitle = isInactive ? "กลับไปใช้งาน" : "ยกเลิกใช้งานโปรแกรม";
  const actionButtonLabel = isInactive ? "กลับไปใช้งาน" : "ยกเลิกใช้งาน";
  const ActionIcon = isInactive ? RestartAltOutlinedIcon : BlockOutlinedIcon;

  const handleOpen = (event) => {
    event.stopPropagation();
    setErrorMessage("");
    setOpen(true);
  };

  const handleClose = (event) => {
    event?.stopPropagation();
    if (!isSaving) setOpen(false);
  };

  const handleStatusChange = async (event) => {
    event.stopPropagation();
    setIsSaving(true);
    setErrorMessage("");

    try {
      await (isInactive ? activateProgram : expireProgram)(programId);
      window.dispatchEvent(new Event("program-status-changed"));
      setOpen(false);
      onExpired?.();
    } catch (error) {
      setErrorMessage(error.message || "ไม่สามารถบันทึกสถานะโปรแกรมได้");
    } finally {
      setIsSaving(false);
    }
  };

  const trigger = variant === "decision" ? (
    <ButtonBase
      onClick={handleOpen}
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
        borderColor: isInactive ? "#d8e6f6" : "#f0cbd0",
        borderRadius: "9px",
        textAlign: "left",
        "&:hover": {
          borderColor: isInactive ? "#8fc0f7" : "#e6aeb5",
          bgcolor: isInactive ? "#f7fbff" : "#fff8f8",
        },
      }}
    >
      <Box>
        <Typography sx={{ color: "#24466f", fontSize: 13, fontWeight: 800 }}>{actionTitle}</Typography>
        <Typography sx={{ color: "#7a8da7", fontSize: 11, mt: 0.3 }}>{detail}</Typography>
      </Box>
      <ActionIcon sx={{ color: isInactive ? "#2178e7" : "#bf3744", fontSize: 22 }} />
    </ButtonBase>
  ) : (
    <Button
      size="small"
      color={isInactive ? "primary" : "error"}
      variant="outlined"
      startIcon={<ActionIcon fontSize="small" />}
      onClick={handleOpen}
      sx={{ flex: fullWidth ? "1 1 0" : "0 0 auto", minWidth: 0, minHeight: 34, px: 1.35, borderRadius: "7px", fontSize: 11, fontWeight: 800, textTransform: "none", whiteSpace: "nowrap" }}
    >
      {actionButtonLabel}
    </Button>
  );

  return (
    <>
      {trigger}
      <Dialog data-confirmation-dialog="true" open={open} onClose={handleClose} maxWidth="xs" fullWidth slotProps={{ paper: { sx: { borderRadius: "14px" } } }}>
        <DialogTitle sx={{ color: "#263f63", fontWeight: 800 }}>{actionTitle}</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: "#405a7b", lineHeight: 1.65 }}>
            {isInactive ? (
              <>ต้องการนำโปรแกรมที่เลือกกลับไปใช้งานใช่หรือไม่?</>
            ) : (
              <>ต้องการยกเลิกใช้งานโปรแกรมที่เลือกใช่หรือไม่?</>
            )}
          </Typography>
          <Typography sx={{ color: "#405a7b", mt: 1.5, lineHeight: 1.65 }}>
            คำสั่งนี้มีผลกับทุกเวอร์ชันของโปรแกรมเดียวกัน แม้เลือกเพียงเวอร์ชันเดียว เวอร์ชันอื่นในกลุ่มเดียวกันก็จะได้รับผลด้วย
          </Typography>
          <Typography sx={{ color: "#7c8ea7", fontSize: 12, mt: 1 }}>
            {isInactive
              ? "โปรแกรมจะกลับไปอยู่ในรายการที่กำลังใช้งาน"
              : "โปรแกรมจะย้ายไปอยู่ในรายการโปรแกรมที่ยกเลิกใช้งาน"}
          </Typography>
          {errorMessage && <Typography role="alert" sx={{ color: "#b42318", fontSize: 12, mt: 1.5 }}>{errorMessage}</Typography>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleClose} disabled={isSaving} sx={{ color: "#56708f", textTransform: "none" }}>กลับ</Button>
          <Button color={isInactive ? "primary" : "error"} variant="contained" onClick={handleStatusChange} disabled={isSaving} sx={{ textTransform: "none" }}>
            {isSaving ? "กำลังบันทึก..." : `ยืนยัน${actionButtonLabel}`}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
