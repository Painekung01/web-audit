import { Box, Typography } from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";

function PageTitle({ title, description, breadcrumbs = [], showBreadcrumbs = true, sx = {} }) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        flexWrap: "wrap",
        gap: 2,
        ...sx,
      }}
    >
      <Box>
        <Typography
          component="h1"
          variant="h4"
          sx={{
            fontWeight: 800,
            color: "#1E293B",
            fontSize: { xs: "1.5rem", md: "1.875rem" },
            letterSpacing: "-0.02em",
            mb: 0.5,
          }}
        > 
          {title}
        </Typography>
        {description && (
          <Typography
            variant="body2"
            sx={{ color: "#64748B", fontSize: "0.925rem", fontWeight: 400 }}
          >
            {description}
          </Typography>
        )}
      </Box>

      {showBreadcrumbs && breadcrumbs.length > 0 && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            color: "#64748B",
            fontSize: "0.85rem",
            fontWeight: 500,
          }}
        >
          <HomeIcon sx={{ fontSize: 18, color: "#64748B" }} />
          {breadcrumbs.map((breadcrumb, index) => (
            <Box key={breadcrumb} component="span" sx={{ display: "contents" }}>
              <span>/</span>
              <span
                style={
                  index === breadcrumbs.length - 1
                    ? { color: "#475569", fontWeight: 600 }
                    : undefined
                }
              >
                {breadcrumb}
              </span>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}

export default PageTitle;
