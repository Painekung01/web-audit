import { formatDatabaseDateTime } from "../../utilities/dateTime";

export const COLORS = {
  ink: "#142e53",
  text: "#425e83",
  muted: "#7286a2",
  blue: "#027BF0",
  blueSoft: "#ebf4ff",
  line: "#dbe7f5",
  page: "#f5f8fd",
  green: "#137c43",
  greenSoft: "#eaf8ee",
  amber: "#a86400",
  amberSoft: "#fff5df",
  red: "#c73745",
  redSoft: "#fff0f1",
};

export const PANEL_SX = {
  border: `1px solid ${COLORS.line}`,
  borderRadius: "13px",
  bgcolor: "#fff",
  boxShadow: "0 5px 18px rgba(34,70,116,.045)",
};

export function formatProgramsReportDateTime(value) {
  return formatDatabaseDateTime(value);
}
