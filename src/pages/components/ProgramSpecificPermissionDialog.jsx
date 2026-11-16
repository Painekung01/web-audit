import { memo, useCallback, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CloseIcon from "@mui/icons-material/Close";
import { COLORS } from "./programsReportTheme";

const ComputerPermissionRow = memo(function ComputerPermissionRow({
  checked,
  computerName,
  isFirst,
  onToggleComputer,
}) {
  const handleChange = useCallback(() => {
    onToggleComputer(computerName);
  }, [computerName, onToggleComputer]);

  return (
    <FormControlLabel
      sx={{
        alignItems: "center",
        m: 0,
        width: "100%",
        minHeight: 58,
        py: 1,
        borderTop: isFirst ? "none" : "1px solid #e5edf7",
      }}
      control={<Checkbox checked={checked} onChange={handleChange} />}
      label={
        <Typography noWrap sx={{ color: "#2a466c", fontSize: 13, fontWeight: 800 }}>
          อนุญาตให้ {computerName} ติดตั้งได้
        </Typography>
      }
    />
  );
});

const COMPUTER_ROW_HEIGHT = 58;
const COMPUTER_LIST_MAX_HEIGHT = 290;
const COMPUTER_LIST_OVERSCAN = 3;

function ComputerPermissionList({ computers, onToggleComputer, selectedComputerNames }) {
  const [scrollTop, setScrollTop] = useState(0);
  const totalHeight = computers.length * COMPUTER_ROW_HEIGHT;
  const viewportHeight = Math.min(totalHeight, COMPUTER_LIST_MAX_HEIGHT);
  const firstIndex = Math.max(0, Math.floor(scrollTop / COMPUTER_ROW_HEIGHT) - COMPUTER_LIST_OVERSCAN);
  const lastIndex = Math.min(
    computers.length,
    Math.ceil((scrollTop + viewportHeight) / COMPUTER_ROW_HEIGHT) + COMPUTER_LIST_OVERSCAN,
  );
  const visibleComputers = computers.slice(firstIndex, lastIndex);

  const handleScroll = useCallback((event) => {
    setScrollTop(event.currentTarget.scrollTop);
  }, []);

  return (
    <Box
      aria-label="รายการเครื่องที่อนุญาตได้"
      onScroll={handleScroll}
      sx={{
        height: viewportHeight,
        overflowY: totalHeight > COMPUTER_LIST_MAX_HEIGHT ? "auto" : "hidden",
        pr: totalHeight > COMPUTER_LIST_MAX_HEIGHT ? 0.75 : 0,
      }}
    >
      <Box sx={{ height: totalHeight, position: "relative" }}>
        <Box
          sx={{
            position: "absolute",
            top: firstIndex * COMPUTER_ROW_HEIGHT,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {visibleComputers.map((computer, visibleIndex) => {
            const computerIndex = firstIndex + visibleIndex;

            return (
              <ComputerPermissionRow
                key={computer.id}
                checked={selectedComputerNames.has(computer.computerName)}
                computerName={computer.computerName}
                isFirst={computerIndex === 0}
                onToggleComputer={onToggleComputer}
              />
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}

function ProgramSpecificPermissionDialog({
  onBack,
  onClose,
  onSave,
  onToggleAllComputers,
  onToggleComputer,
  open,
  program,
  selectedComputerNames,
}) {
  const allSelected = Boolean(program?.computers.length) && program.computers.every(
    (computer) => selectedComputerNames.has(computer.computerName),
  );

  return (
    <Dialog
      data-confirmation-dialog="true"
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { borderRadius: "14px", boxShadow: "0 18px 55px rgba(20,43,75,.25)" } } }}
    >
      {program && (
        <>
          <DialogTitle sx={{ display: "flex", justifyContent: "space-between", gap: 2, p: "23px 25px 17px", borderBottom: `1px solid ${COLORS.line}` }}>
            <Box>
              <Typography sx={{ color: COLORS.ink, fontSize: 19, fontWeight: 800 }}>กำหนดเครื่องที่อนุญาต</Typography>
              <Typography sx={{ color: "#7184a0", fontSize: 12, lineHeight: 1.5, mt: 0.45 }}>
                เลือกเฉพาะเครื่องที่ตรวจพบ {program.programName}
              </Typography>
            </Box>
            <IconButton aria-label="ปิด" onClick={onClose} sx={{ width: 33, height: 33, borderRadius: "8px", color: "#5f7595", bgcolor: "#f1f6fc" }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </DialogTitle>
          <DialogContent sx={{ p: "19px 25px" }}>
            <>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1.25}
                  sx={{
                    alignItems: { sm: "center" },
                    justifyContent: "space-between",
                    p:"17px 0",
                    mb:0,
          
                   
                  }}
                >
                  <Box>
                    <Typography sx={{ color: "#29486f", fontSize: 13, fontWeight: 800 }}>
                      พบโปรแกรมนี้ใน <Box component="span" sx={{ color: COLORS.blue }}>{program.computers.length} เครื่อง</Box>
                    </Typography>
                    <Typography sx={{ color: "#7588a4", fontSize: 11.5, mt: 0.35 }}>
                      เลือกเครื่องที่อนุญาตให้ใช้งานโปรแกรมนี้
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    variant={allSelected ? "outlined" : "contained"}
                    onClick={onToggleAllComputers}
                    sx={{
                      flexShrink: 0,
                      minHeight: 32,
                      px: 1.35,
                      borderRadius: "7px",
                      borderColor: "#d4e2f1",
                      bgcolor: allSelected ? "transparent" : COLORS.blue,
                      color: allSelected ? "#56708f" : "#fff",
                      boxShadow: "none",
                      fontSize: 11,
                      fontWeight: 800,
                      textTransform: "none",
                      whiteSpace: "nowrap",
                      "&:hover": {
                        borderColor: allSelected ? "#b9cce1" : COLORS.blue,
                        bgcolor: allSelected ? "#f4f8fc" : "#0262c2",
                        boxShadow: "none",
                      },
                    }}
                  >
                    {allSelected ? "ยกเลิกเลือกทั้งหมด" : "เลือกทั้งหมด"}
                  </Button>
                </Stack>
                <ComputerPermissionList
                  computers={program.computers}
                  selectedComputerNames={selectedComputerNames}
                  onToggleComputer={onToggleComputer}
                />
            </>
          </DialogContent>
          <DialogActions sx={{ p: "17px 25px 22px", borderTop: `1px solid ${COLORS.line}` }}>
            <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ color: "#56708f", fontSize: 12, fontWeight: 800, textTransform: "none" }}>
              กลับ
            </Button>
            <Box sx={{ flex: 1 }} />
            <Button variant="contained" onClick={onSave} disabled={selectedComputerNames.size === 0} sx={{ borderRadius: "8px", bgcolor: COLORS.blue, fontSize: 12, fontWeight: 800, textTransform: "none", "&:hover": { bgcolor: "#0262c2" } }}>
              บันทึกสิทธิ์
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}

export default ProgramSpecificPermissionDialog;
