import { Box, Button, Paper, Stack } from "@mui/material";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import DevicesOtherOutlinedIcon from "@mui/icons-material/DevicesOtherOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import SystemUpdateAltOutlinedIcon from "@mui/icons-material/SystemUpdateAltOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import { COLORS, PANEL_SX } from "./programsReportTheme";
import { PROGRAM_REPORT_VIEWS } from "./programsReportConstants";

function ProgramsReportNavigation({ view, onChange, pendingCount }) {
  const items = [
    {
      value: PROGRAM_REPORT_VIEWS.REVIEW,
      label: "รายการที่ต้องตรวจสอบ",
      icon: <WarningAmberOutlinedIcon fontSize="small" />,
      count: pendingCount,
    },
    {
      value: PROGRAM_REPORT_VIEWS.MASTER_PROGRAMS,
      label: "โปรแกรมทั้งหมด",
      icon: <Inventory2OutlinedIcon fontSize="small" />,
    },
    {
      value: PROGRAM_REPORT_VIEWS.ALL_COMPUTERS,
      label: "โปรแกรมที่ใช้ได้ทุกเครื่อง",
      icon: <CheckCircleOutlineIcon fontSize="small" />,
    },
    {
      value: PROGRAM_REPORT_VIEWS.REQUIRED_INSTALL,
      label: "บังคับติดตั้งทุกเครื่อง",
      icon: <SystemUpdateAltOutlinedIcon fontSize="small" />,
    },
    {
      value: PROGRAM_REPORT_VIEWS.SPECIFIC_COMPUTERS,
      label: "โปรแกรมที่ใช้ได้เฉพาะเครื่อง",
      icon: <DevicesOtherOutlinedIcon fontSize="small" />,
    },
    {
      value: PROGRAM_REPORT_VIEWS.EXPIRED_PROGRAMS,
      label: "โปรแกรมที่ยกเลิกใช้งาน",
      icon: <BlockOutlinedIcon fontSize="small" />,
    },
  ];

  return (
    <Paper elevation={0} sx={{ ...PANEL_SX, p: "7px", mb: 2.5, overflowX: "auto" }}>
      <Stack direction="row" spacing={0.5} sx={{ minWidth: "max-content" }}>
        {items.map((item) => {
          const active = item.value === view;
          return (
            <Button
              key={item.value}
              onClick={() => onChange(item.value)}
              startIcon={item.icon}
              sx={{
                position: "relative",
                minHeight: 52,
                px: 1.8,
                borderRadius: "9px",
                color: active ? "#146bda" : "#5a6f8d",
                bgcolor: active ? COLORS.blueSoft : "transparent",
                fontSize: "1rem",
                fontWeight: 750,
                whiteSpace: "nowrap",
                textTransform: "none",
                "&:hover": { bgcolor: active ? COLORS.blueSoft : "#f5f9ff" },
                "&::before": active
                  ? {
                      content: '""',
                      position: "absolute",
                      left: 0,
                      width: 3,
                      height: 23,
                      borderRadius: "0 4px 4px 0",
                      bgcolor: COLORS.blue,
                    }
                  : {},
              }}
            >
              {item.label}
              {item.count > 0 && (
                <Box
                  component="span"
                  sx={{
                    ml: 0.9,
                    minWidth: 25,
                    px: 0.7,
                    py: "2px",
                    borderRadius: 99,
                    color: "#bd3845",
                    bgcolor: COLORS.redSoft,
                    fontSize: "0.85rem",
                    lineHeight: 1.1,
                  }}
                >
                  {item.count}
                </Box>
              )}
            </Button>
          );
        })}
      </Stack>
    </Paper>
  );
}

export default ProgramsReportNavigation;
