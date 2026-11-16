import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Select,
  MenuItem,
  TextField,
  IconButton,
  InputAdornment,
  OutlinedInput,
  FormControl,
  Checkbox,
  ListItemText,
} from "@mui/material";

import DesktopWindowsIcon from "@mui/icons-material/DesktopWindows";
import FilterListIcon from "@mui/icons-material/FilterList";
import SearchIcon from "@mui/icons-material/Search";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import CheckBoxIcon from "@mui/icons-material/CheckBox";

import { mockHardwareData, mockDepartments } from "../../data/hardwareMockData";
import ComputersDialogTest from "../../dialogs/ComputersDialogTest";
import {
  getComputerTotal,
  getComputers,
  searchComputers,
} from "../../services/computerService";
import { getDepartments } from "../../services/departmentService";
import PageTitle from "../PageTitle";

const columns = [
  {
    field: "computer_name",
    headerName: "Computer Name",
    placeholder: "IT_1234",
  },
  { field: "dept", headerName: "Department", placeholder: "IT" },
  { field: "com_type", headerName: "Computer Type", placeholder: "NB" },
  { field: "brand", headerName: "Brand", placeholder: "Dell" },
  { field: "model", headerName: "Model", placeholder: "Latitude 5420" },
  { field: "os", headerName: "Operating System", placeholder: "Windows 11" },
  { field: "serial_no", headerName: "Serial No.", placeholder: "SN123456" },
  { field: "asset", headerName: "Asset", placeholder: "1060234" },
];

function Computers() {
  const [rows, setRows] = useState([]);
  const [counts, setCounts] = useState(0);
  const [departments, setDepartments] = useState([]);
  const [selectedFields, setSelectedFields] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({
    field: null,
    direction: "asc",
  });

  const [selectedComputer, setSelectedComputer] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // ใช้ useRef เก็บ Map เป็น In-Memory Cache สำหรับเก็บข้อมูลแต่ละหน้าที่เคยดึงแล้ว
  const pageDataMap = useRef(new Map());
  const totalCountRef = useRef(0);

  // Handle column selection for search filtering
  const handleFilterFieldChange = (event) => {
    const {
      target: { value },
    } = event;
    setSelectedFields(typeof value === "string" ? value.split(",") : value);
    setCurrentPage(1);
  };

  // Fetch computers from API (Normal pagination or Search by fields & value)
  async function fetchComputers() {
    try {
      const keyword = searchText.trim();

      if (keyword) {
        // ส่ง fields หลายตัวร่วมกับ value ไปที่ /computers/search?fields=...&value=...
        const targetFields =
          selectedFields.length > 0
            ? selectedFields.join(",")
            : "computer_name";
        const searchCacheKey = `p_${currentPage}_s_${pageSize}_k_${keyword}`;

        if (pageDataMap.current.has(searchCacheKey)) {
          console.log(
            `[Cache] ดึงข้อมูลการค้นหา "${keyword}" จาก Cache หน้า ${currentPage}`,
          );
          const cachedSearchData = pageDataMap.current.get(searchCacheKey);
          setRows(cachedSearchData);
          setCounts(cachedSearchData.length);
          return;
        }

        const data = await searchComputers({
          fields: targetFields,
          value: keyword,
        });
        console.log(`data => `, data);
        if (Array.isArray(data)) {
          pageDataMap.current.set(searchCacheKey, data);
          setRows(data);
          setCounts(data.length);
          return;
        }
        setRows([]);
        setCounts(0);
        return;
      }

      // เมื่อไม่ได้ค้นหา: ตรวจสอบว่ามีข้อมูลของหน้านี้ใน Cache หรือยัง
      const cacheKey = `p_${currentPage}_s_${pageSize}`;
      if (pageDataMap.current.has(cacheKey)) {
        console.log(
          `[Cache] ดึงข้อมูลหน้า ${currentPage} จาก Cache (ไม่ต้องยิง API ซ้ำ)`,
        );
        setRows(pageDataMap.current.get(cacheKey));
        if (totalCountRef.current > 0) {
          setCounts(totalCountRef.current);
        }
        return;
      }

      // ถ้ายังไม่มีใน Cache: ยิง API ดึงข้อมูลใหม่
      const offset = (currentPage - 1) * pageSize;
      const data = await getComputers({
        limit: pageSize,
        offset,
      });
      if (Array.isArray(data)) {
        // บันทึกผลลัพธ์ลงใน Cache สำหรับหน้านี้
        pageDataMap.current.set(cacheKey, data);
        setRows(data);
        return;
      }
      // Fallback if API response is empty or invalid
      const fallbackOffset = (currentPage - 1) * pageSize;
      setRows(
        mockHardwareData.slice(fallbackOffset, fallbackOffset + pageSize),
      );
    } catch (error) {
      console.warn(
        "Failed to fetch computers from API, using fallback data:",
        error,
      );
      const fallbackOffset = (currentPage - 1) * pageSize;
      setRows(
        mockHardwareData.slice(fallbackOffset, fallbackOffset + pageSize),
      );
    }
  }

  async function getTotalsComputers() {
    try {
      const data = await getComputerTotal();
      const c = data.count_computer;
      console.log("counts =>", c);
      totalCountRef.current = c;
      setCounts(c);
    } catch (err) {
      console.warn("Failed to fetch counts, fallback to mock size", err);
      totalCountRef.current = mockHardwareData.length;
      setCounts(mockHardwareData.length);
    }
  }

  // Fetch departments from API
  async function loadDepartments() {
    try {
      const data = await getDepartments();
      if (Array.isArray(data) && data.length > 0) {
        setDepartments(data);
        return;
      }
      setDepartments(mockDepartments);
    } catch (error) {
      console.warn(
        "Failed to load departments from API, using fallback departments:",
        error,
      );
      setDepartments(mockDepartments);
    }
  }

  // เรียก fetchComputers เมื่อเปลี่ยนหน้า, ขนาดหน้า, คำค้นหา หรือฟิลด์ที่เลือก

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchComputers();
      if (!searchText.trim()) {
        getTotalsComputers();
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [currentPage, pageSize, searchText, selectedFields]);

  useEffect(() => {
    loadDepartments();
    getTotalsComputers();
  }, []);

  // Helper to format row value (e.g. Department ID -> Code)
  const getCellValue = (row, field) => {
    if (field === "dept") {
      const deptObj = departments.find(
        (d) => d.id === row.dept || d.code === row.dept,
      );
      return deptObj?.code ?? row.dept ?? "";
    }
    return String(row[field] ?? "");
  };

  // Sort rows
  const sortedRows = useMemo(() => {
    if (!sortConfig.field) return rows;

    return [...rows].sort((a, b) => {
      const aVal = getCellValue(a, sortConfig.field);
      const bVal = getCellValue(b, sortConfig.field);
      const cmp = aVal.localeCompare(bVal, undefined, {
        numeric: true,
        sensitivity: "base",
      });
      return sortConfig.direction === "asc" ? cmp : -cmp;
    });
  }, [rows, sortConfig, departments]);

  // Total items from API counts endpoint or search results count
  const totalItems = counts > 0 ? counts : rows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  // Reset page if current page out of bounds
  const validCurrentPage = Math.min(currentPage, totalPages);

  // Grouping page dots into chunks of 10 (1-10, 11-20, 21-30, etc.)
  const dotsChunkSize = 10;
  const currentChunk = Math.floor((validCurrentPage - 1) / dotsChunkSize);
  const chunkStartPage = currentChunk * dotsChunkSize + 1;
  const chunkEndPage = Math.min(totalPages, chunkStartPage + dotsChunkSize - 1);

  const chunkPages = useMemo(() => {
    const pages = [];
    for (let p = chunkStartPage; p <= chunkEndPage; p++) {
      pages.push(p);
    }
    return pages;
  }, [chunkStartPage, chunkEndPage]);

  // ถ้าค้นหา ให้แบ่งหน้าจากผลลัพธ์ search แต่ถ้าปกติ Backend แบ่ง LIMIT & OFFSET มาให้อยู่แล้ว
  const isSearching = Boolean(searchText.trim());
  const paginatedRows = useMemo(() => {
    if (isSearching) {
      const start = (validCurrentPage - 1) * pageSize;
      return sortedRows.slice(start, start + pageSize);
    }
    return sortedRows;
  }, [sortedRows, isSearching, validCurrentPage, pageSize]);

  const handleSort = (field) => {
    setSortConfig((prev) => {
      if (prev.field === field) {
        return {
          field,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { field, direction: "asc" };
    });
  };

  const handleRowClick = (row) => {
    setSelectedComputer(row);
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  const handleSaveSuccess = (updatedComputer) => {
    // ล้าง Cache เมื่อมีการแก้ไขข้อมูลสำเร็จ เพื่อให้เปิดหน้านั้นมาได้ข้อมูลอัปเดตล่าสุด
    pageDataMap.current.clear();
    setRows((prev) =>
      prev.map((item) =>
        item.serial_no === updatedComputer.serial_no ? updatedComputer : item,
      ),
    );
  };

  const placeholderText = selectedFields
    .map((f) => columns.find((c) => c.field === f)?.placeholder || f)
    .join(", ");

  const startIdx = totalItems === 0 ? 0 : (validCurrentPage - 1) * pageSize + 1;
  const endIdx = Math.min(validCurrentPage * pageSize, totalItems);

  return (
    <Box
      sx={{
        width: "100%",
        p: 0,
        backgroundColor: "transparent",
        boxSizing: "border-box",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <PageTitle
        title="Hardware Record"
        description="จัดการข้อมูลคอมพิวเตอร์และอุปกรณ์ไอทีขององค์กร"
        breadcrumbs={["Hardware Record"]}
        sx={{ mb: 3 }}
      />

      {/* Control Bar: Stat card, Filter Columns, Search Input, Show per page */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          mb: 3,
          flexWrap: "wrap",
        }}
      >
        {/* Total Devices Stat Card */}
        <Paper
          elevation={0}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            px: 2.5,
            py: 1.5,
            backgroundColor: "#EFF6FF",
            borderRadius: "16px",
            border: "1px solid #DBEAFE",
            minWidth: 210,
          }}
        >
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: "12px",
              backgroundColor: "#DBEAFE",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#2563EB",
            }}
          >
            <DesktopWindowsIcon sx={{ fontSize: 26 }} />
          </Box>
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: "#3B82F6",
                fontWeight: 600,
                fontSize: "0.825rem",
                display: "block",
                lineHeight: 1.2,
                mb: 0.25,
              }}
            >
              Total Devices
            </Typography>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                color: "#1E3A8A",
                fontSize: "1.65rem",
                lineHeight: 1,
              }}
            >
              {counts}
            </Typography>
          </Box>
        </Paper>

        {/* Filter Columns & Search Controls */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            flexWrap: "wrap",
            flexGrow: 1,
            maxWidth: { md: "650px" },
          }}
        >
          {/* Filter Columns Dropdown (Multi-select with checkboxes) */}
          <FormControl
            sx={{
              minWidth: 200,
              backgroundColor: "#FFFFFF",
              borderRadius: "10px",
            }}
          >
            <Select
              multiple
              displayEmpty
              value={selectedFields}
              onChange={handleFilterFieldChange}
              input={
                <OutlinedInput
                  startAdornment={
                    <InputAdornment position="start">
                      <FilterListIcon sx={{ color: "#64748B", fontSize: 20 }} />
                    </InputAdornment>
                  }
                  sx={{
                    borderRadius: "10px",
                    height: "46px",
                    fontSize: "0.875rem",
                    "& fieldset": { borderColor: "#E2E8F0" },
                    "&:hover fieldset": { borderColor: "#CBD5E1" },
                    "&.Mui-focused fieldset": { borderColor: "#2563EB" },
                  }}
                />
              }
              renderValue={(selected) => {
                if (selected.length === 0) {
                  return (
                    <span style={{ color: "#334155", fontWeight: 500 }}>
                      Filter Columns
                    </span>
                  );
                }
                return selected
                  .map(
                    (field) =>
                      columns.find((c) => c.field === field)?.headerName ||
                      field,
                  )
                  .join(", ");
              }}
            >
              {columns.map((col) => {
                const isSelected = selectedFields.includes(col.field);
                return (
                  <MenuItem key={col.field} value={col.field}>
                    <Checkbox
                      checked={isSelected}
                      icon={<CheckBoxOutlineBlankIcon fontSize="small" />}
                      checkedIcon={<CheckBoxIcon fontSize="small" />}
                      sx={{ p: 0.5, mr: 1, color: "#2563EB" }}
                    />
                    <ListItemText primary={col.headerName} />
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>

          {/* Search Box with dynamic placeholder example */}
          <TextField
            placeholder={
              selectedFields.length > 0
                ? `เช่น ${placeholderText}`
                : "เลือกคอลัมน์เพื่อค้นหา..."
            }
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setCurrentPage(1);
            }}
            sx={{
              flexGrow: 1,
              backgroundColor: "#FFFFFF",
              borderRadius: "10px",
              "& .MuiOutlinedInput-root": {
                height: "46px",
                borderRadius: "10px",
                fontSize: "0.875rem",
                "& fieldset": { borderColor: "#E2E8F0" },
                "&:hover fieldset": { borderColor: "#CBD5E1" },
                "&.Mui-focused fieldset": { borderColor: "#2563EB" },
              },
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "#94A3B8", fontSize: 20 }} />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Box>

        {/* Show per page Dropdown */}
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 1.5, ml: "auto" }}
        >
          <Typography
            variant="body2"
            sx={{ color: "#475569", fontSize: "0.875rem", fontWeight: 500 }}
          >
            Show per page
          </Typography>
          <FormControl sx={{ minWidth: 75, backgroundColor: "#FFFFFF" }}>
            <Select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              sx={{
                height: "42px",
                borderRadius: "10px",
                fontSize: "0.875rem",
                fontWeight: 600,
                color: "#1E293B",
                "& fieldset": { borderColor: "#E2E8F0" },
                "&:hover fieldset": { borderColor: "#CBD5E1" },
                "&.Mui-focused fieldset": { borderColor: "#2563EB" },
              }}
            >
              <MenuItem value={5}>5</MenuItem>
              <MenuItem value={10}>10</MenuItem>
              <MenuItem value={25}>25</MenuItem>
              <MenuItem value={50}>50</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* Main Table Card */}
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          borderRadius: "16px",
          border: "1px solid #E2E8F0",
          overflow: "hidden",
          backgroundColor: "#FFFFFF",
          boxShadow: "0px 1px 3px rgba(0, 0, 0, 0.04)",
        }}
      >
        <TableContainer sx={{ overflowX: "auto" }}>
          <Table sx={{ minWidth: 950 }} aria-label="hardware table">
            <TableHead>
              <TableRow
                sx={{
                  backgroundColor: "#F8FAFC",
                  borderBottom: "1px solid #E2E8F0",
                }}
              >
                {columns.map((col) => (
                  <TableCell
                    key={col.field}
                    onClick={() => handleSort(col.field)}
                    sx={{
                      py: 1.75,
                      px: 2,
                      fontWeight: 700,
                      color: "#475569",
                      fontSize: "0.825rem",
                      cursor: "pointer",
                      userSelect: "none",
                      whiteSpace: "nowrap",
                      "&:hover": {
                        backgroundColor: "#F1F5F9",
                        color: "#0F172A",
                      },
                    }}
                  >
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 0.75 }}
                    >
                      <span>{col.headerName}</span>
                      <UnfoldMoreIcon sx={{ fontSize: 16, color: "#94A3B8" }} />
                    </Box>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedRows.length > 0 ? (
                paginatedRows.map((row, idx) => (
                  <TableRow
                    key={row.id || row.serial_no || idx}
                    onClick={() => handleRowClick(row)}
                    sx={{
                      cursor: "pointer",
                      transition: "background-color 0.15s ease",
                      borderBottom: "1px solid #F1F5F9",
                      "&:hover": {
                        backgroundColor: "#F8FAFC",
                      },
                      "&:last-child td, &:last-child th": {
                        border: 0,
                      },
                    }}
                  >
                    <TableCell
                      sx={{
                        py: 1.75,
                        px: 2,
                        color: "#334155",
                        fontWeight: 600,
                        fontSize: "0.85rem",
                      }}
                    >
                      {getCellValue(row, "computer_name")}
                    </TableCell>
                    <TableCell
                      sx={{
                        py: 1.75,
                        px: 2,
                        color: "#475569",
                        fontSize: "0.85rem",
                      }}
                    >
                      {getCellValue(row, "dept")}
                    </TableCell>
                    <TableCell
                      sx={{
                        py: 1.75,
                        px: 2,
                        color: "#475569",
                        fontSize: "0.85rem",
                      }}
                    >
                      {getCellValue(row, "com_type")}
                    </TableCell>
                    <TableCell
                      sx={{
                        py: 1.75,
                        px: 2,
                        color: "#475569",
                        fontSize: "0.85rem",
                      }}
                    >
                      {getCellValue(row, "brand")}
                    </TableCell>
                    <TableCell
                      sx={{
                        py: 1.75,
                        px: 2,
                        color: "#475569",
                        fontSize: "0.85rem",
                      }}
                    >
                      {getCellValue(row, "model")}
                    </TableCell>
                    <TableCell
                      sx={{
                        py: 1.75,
                        px: 2,
                        color: "#475569",
                        fontSize: "0.85rem",
                      }}
                    >
                      {getCellValue(row, "os")}
                    </TableCell>
                    <TableCell
                      sx={{
                        py: 1.75,
                        px: 2,
                        color: "#475569",
                        fontSize: "0.85rem",
                      }}
                    >
                      {getCellValue(row, "serial_no")}
                    </TableCell>
                    <TableCell
                      sx={{
                        py: 1.75,
                        px: 2,
                        color: "#475569",
                        fontSize: "0.85rem",
                      }}
                    >
                      {getCellValue(row, "asset")}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    align="center"
                    sx={{ py: 4, color: "#94A3B8" }}
                  >
                    ไม่พบข้อมูลที่ตรงกับการค้นหา
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Footer Pagination Section */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            px: 3,
            py: 2,
            borderTop: "1px solid #F1F5F9",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          {/* Showing X–Y of N devices */}
          <Typography
            variant="body2"
            sx={{ color: "#64748B", fontSize: "0.875rem", fontWeight: 500 }}
          >
            Showing {totalItems === 0 ? 0 : startIdx}–{endIdx} of {totalItems}{" "}
            devices
          </Typography>

          {/* Dots Pagination + Next / Prev Buttons */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {/* Prev Button */}
            <IconButton
              size="small"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={validCurrentPage === 1}
              sx={{
                border: "1px solid #E2E8F0",
                borderRadius: "8px",
                p: 0.75,
                color: validCurrentPage === 1 ? "#CBD5E1" : "#334155",
                "&:hover": { backgroundColor: "#F8FAFC" },
              }}
            >
              <ChevronLeftIcon sx={{ fontSize: 20 }} />
            </IconButton>

            {/* Pagination Dots */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {chunkPages.map((pageNum) => {
                const isActive = pageNum === validCurrentPage;
                return (
                  <Box
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    title={`Page ${pageNum}`}
                    sx={{
                      width: isActive ? 12 : 8,
                      height: isActive ? 12 : 8,
                      borderRadius: "50%",
                      backgroundColor: isActive ? "#2563EB" : "#CBD5E1",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        backgroundColor: isActive ? "#1D4ED8" : "#94A3B8",
                        transform: "scale(1.15)",
                      },
                    }}
                  />
                );
              })}
            </Box>

            {/* Next Button */}
            <IconButton
              size="small"
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              disabled={validCurrentPage === totalPages}
              sx={{
                border: "1px solid #E2E8F0",
                borderRadius: "8px",
                p: 0.75,
                color: validCurrentPage === totalPages ? "#CBD5E1" : "#334155",
                "&:hover": { backgroundColor: "#F8FAFC" },
              }}
            >
              <ChevronRightIcon sx={{ fontSize: 20 }} />
            </IconButton>

            {/* Page X of Y text */}
            <Typography
              variant="body2"
              sx={{
                color: "#475569",
                fontSize: "0.875rem",
                fontWeight: 500,
                ml: 1,
              }}
            >
              Page {validCurrentPage} of {totalPages}
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Dialog for details/edit when clicking row */}
      {dialogOpen && selectedComputer && (
        <ComputersDialogTest
          open={dialogOpen}
          computer={selectedComputer}
          departments={departments}
          onClose={handleDialogClose}
          onSaveSuccess={handleSaveSuccess}
        />
      )}
    </Box>
  );
}

export default Computers;
