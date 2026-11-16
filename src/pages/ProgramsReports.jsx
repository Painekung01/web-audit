import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Box, Button, Snackbar, Stack, Typography } from "@mui/material";
import { getProgramAuditPage, insertProgramPrivilegesByComputer } from "../services/auditService";
import { invalidateReads } from '../services/cachedRequests';
import RefreshIcon from "@mui/icons-material/Refresh";
import ProgramsReportNavigation from "./components/ProgramsReportNavigation";
import ProgramsReviewQueue from "./components/ProgramsReviewQueue";
import ProgramDetailsDrawer from "./components/ProgramDetailsDrawer";
import ProgramSpecificPermissionDialog from "./components/ProgramSpecificPermissionDialog";
import { SpecificComputersProgramList } from "./components/ProgramPermissionLists";
import RequiredInstallProgramList from "./components/RequiredInstallProgramList";
import { ExpiredProgramsList } from "./components/ProgramMasterLists";
import MasterProgramSelectionList from "./components/MasterProgramSelectionList";
import { RemoveProgramAuditDialog, RevokePermissionDialog } from "./components/ProgramsReportActionDialogs";
import { COLORS } from "./components/programsReportTheme";
import { PROGRAM_REPORT_VIEWS } from "./components/programsReportConstants";

const DETAIL_STEP = {
  DETAILS: "details",
  SPECIFIC: "specific",
};

/**
 * Converts the report API response to the small view model used by this page.
 * The API already groups computers by program, so no client-side grouping is
 * needed. Keep this mapping at the boundary so the rest of the page can use
 * predictable camelCase property names.
 */
function normalizeProgramReports(reports) {
  return reports.map(({ program_id, program_name, is_expired, violation_type, computers, latest_created_time }) => ({
    programId: program_id,
    programName: program_name ?? "-",
    isExpired: Number(is_expired) === 1,
    violationType: Number(violation_type),
    latestCreatedTime: latest_created_time ?? null,
    computers: Array.isArray(computers)
      ? computers.map(({ computer_name, created_time }, index) => ({
          id: `${program_id}:${computer_name ?? "unknown"}:${index}`,
          computerName: computer_name ?? "-",
          createdTime: created_time ?? latest_created_time ?? null,
        }))
      : [],
  }));
}

function ProgramsReports() {
  const [view, setView] = useState(PROGRAM_REPORT_VIEWS.REVIEW);
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [groups, setGroups] = useState([]);
  const [totalPrograms, setTotalPrograms] = useState(null);
  const [filteredTotal, setFilteredTotal] = useState(0);
  const [queueError, setQueueError] = useState('');
  const [isLoadingPrograms, setIsLoadingPrograms] = useState(true);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [detailStep, setDetailStep] = useState(DETAIL_STEP.DETAILS);
  const [selectedComputerNames, setSelectedComputerNames] = useState(() => new Set());
  const [allComputerPrograms, setAllComputerPrograms] = useState([]);
  const [specificComputerPrograms, setSpecificComputerPrograms] = useState([]);
  const [revokeTarget, setRevokeTarget] = useState(null);
  const [keepConfirmOpen, setKeepConfirmOpen] = useState(false);
  const [notice, setNotice] = useState(null);
  const [reportRefreshVersion, setReportRefreshVersion] = useState(0);
  const [violationTypeFilter, setViolationTypeFilter] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTotalPrograms() {
      try {
        const data = await getProgramAuditPage({ signal: controller.signal });
        if (controller.signal.aborted) return;
        const total = Number(data?.total);

        if (Number.isFinite(total) && total >= 0) {
          setTotalPrograms(total);
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          setTotalPrograms(null);
        }
      }
    }

    loadTotalPrograms();
    return () => controller.abort();
  }, [reportRefreshVersion]);

  useEffect(() => {
    const refreshProgramReports = () => {
      invalidateReads(['programs']);
      setReportRefreshVersion((current) => current + 1);
    };

    window.addEventListener("program-status-changed", refreshProgramReports);

    return () => window.removeEventListener("program-status-changed", refreshProgramReports);
  }, []);

  useEffect(() => {
    if (view !== PROGRAM_REPORT_VIEWS.REVIEW || search.trim() !== debouncedSearch) return;
    const controller = new AbortController();
    async function loadPrograms() {
      setIsLoadingPrograms(true);
      setQueueError('');
      try {
        const data = await getProgramAuditPage({
          limit: pageSize, offset: (currentPage - 1) * pageSize,
          search: debouncedSearch, violationType: violationTypeFilter, signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (!Array.isArray(data.items) || !Number.isFinite(Number(data.total))) {
          throw new Error('Invalid program audit page response');
        }
        setGroups(normalizeProgramReports(data.items));
        setFilteredTotal(Number(data.total));
        if (!debouncedSearch && violationTypeFilter === '') setTotalPrograms(Number(data.total));
        const lastPage = Math.max(1, Math.ceil(Number(data.total) / pageSize));
        if (currentPage > lastPage) setCurrentPage(lastPage);
      } catch (error) {
        if (error.name !== 'AbortError' && !controller.signal.aborted) {
          setGroups([]);
          setFilteredTotal(0);
          setQueueError(error.message);
          setNotice({ message: `ไม่สามารถโหลดรายการโปรแกรมได้: ${error.message}`, severity: 'error' });
        }
      } finally {
        if (!controller.signal.aborted) setIsLoadingPrograms(false);
      }
    }
    loadPrograms();
    return () => controller.abort();
  }, [view, currentPage, pageSize, search, debouncedSearch, violationTypeFilter, reportRefreshVersion]);

  // The review queue searches and paginates on the server. Do not derive a
  // page count from this page's cached rows, because that would clamp a
  // search result back to page 1 before the next server page can load.
  const totalItems = filteredTotal;
  const validCurrentPage = currentPage;
  const visibleGroups = groups;

  const activeComputerCount = useMemo(() => {
    const computerNames = new Set();

    groups.forEach((group) => {
      group.computers.forEach((computer) => computerNames.add(computer.computerName));
    });

    return computerNames.size;
  }, [groups]);

  const pageCopy = {
    [PROGRAM_REPORT_VIEWS.REVIEW]: {
      title: "รายการโปรแกรมที่ต้องตรวจสอบ",
      subtitle: "คลิกที่รายการ เพื่อดูรายละเอียดและกำหนดสิทธิ์การใช้งาน",
    },
    [PROGRAM_REPORT_VIEWS.ALL_COMPUTERS]: { title: "โปรแกรมที่ใช้ได้ทุกเครื่อง", subtitle: "อนุญาตให้ใช้ได้ทุกเครื่องโดยไม่บังคับติดตั้ง" },
    [PROGRAM_REPORT_VIEWS.REQUIRED_INSTALL]: { title: "บังคับติดตั้งทุกเครื่อง", subtitle: "โปรแกรมที่กำหนดให้ทุกเครื่องต้องติดตั้ง" },
    [PROGRAM_REPORT_VIEWS.MASTER_PROGRAMS]: {
      title: "โปรแกรมทั้งหมด",
      subtitle: "แสดงรายการทั้งหมดจาก Program Master",
    },
    [PROGRAM_REPORT_VIEWS.SPECIFIC_COMPUTERS]: {
      title: "โปรแกรมที่ใช้ได้เฉพาะเครื่อง",
      subtitle: "เลือกโปรแกรมเพื่อจัดการหลายรายการ หรือกางดูชื่อเครื่อง",
    },
    [PROGRAM_REPORT_VIEWS.EXPIRED_PROGRAMS]: {
      title: "โปรแกรมที่ยกเลิกใช้งาน",
      subtitle: "",
    },
  }[view];

  const closeDetail = () => {
    setSelectedProgram(null);
    setDetailStep(DETAIL_STEP.DETAILS);
    setSelectedComputerNames(new Set());
    setKeepConfirmOpen(false);
  };

  const openDetail = (program) => {
    setSelectedProgram(program);
    setDetailStep(DETAIL_STEP.DETAILS);
    setSelectedComputerNames(new Set());
  };

  const removePendingComputers = (programId, computerNames) => {
    const namesToRemove = new Set(computerNames);

    setGroups((current) =>
      current.flatMap((program) => {
        if (program.programId !== programId) return [program];

        const remainingComputers = program.computers.filter(
          (computer) => !namesToRemove.has(computer.computerName),
        );

        return remainingComputers.length ? [{ ...program, computers: remainingComputers }] : [];
      }),
    );
  };

  // เขียนฟังก์ชันสำหรับอนุญาตให้ทุกเครื่องใช้งานโปรแกรมที่เลือก
  const allowAllComputers = () => { 
    if (!selectedProgram) return;

    setAllComputerPrograms((current) => {
      if (current.some((program) => program.programId === selectedProgram.programId)) return current;

      return [...current, { programId: selectedProgram.programId, programName: selectedProgram.programName }];
    });
    removePendingComputers(
      selectedProgram.programId,
      selectedProgram.computers.map((computer) => computer.computerName),
    );
    invalidateReads(['programs']);
    setTotalPrograms((current) => (Number.isFinite(current) ? Math.max(0, current - 1) : current));
    window.dispatchEvent(new Event("program-status-changed"));
    closeDetail();
    setView(PROGRAM_REPORT_VIEWS.ALL_COMPUTERS);
    setNotice({ message: "บันทึกการอนุญาตทุกเครื่องแล้ว", severity: "success" });
  };

  const requireAllComputers = () => {
    if (!selectedProgram) return;
    invalidateReads(['programs']);
    window.dispatchEvent(new Event("program-status-changed"));
    closeDetail();
    setView(PROGRAM_REPORT_VIEWS.REQUIRED_INSTALL);
    setNotice({ message: "บังคับติดตั้งทุกเครื่องแล้ว รายการเครื่องที่ขาดจะแสดงเมื่อ Agent ส่งข้อมูล", severity: "success" });
  };

  const openSpecificComputerStep = () => {
    if (!selectedProgram) return;

    setSelectedComputerNames(
      selectedProgram.computers.length === 1
        ? new Set([selectedProgram.computers[0].computerName])
        : new Set(),
    );
    setDetailStep(DETAIL_STEP.SPECIFIC);
  };

  const toggleComputer = useCallback((computerName) => {
    setSelectedComputerNames((current) => {
      const next = new Set(current);

      if (next.has(computerName)) next.delete(computerName);
      else next.add(computerName);

      return next;
    });
  }, []);

  const toggleAllComputers = useCallback(() => {
    if (!selectedProgram) return;

    const computerNames = selectedProgram.computers.map((computer) => computer.computerName);
    setSelectedComputerNames((current) => {
      const allSelected = computerNames.length > 0 && computerNames.every((computerName) => current.has(computerName));
      return allSelected ? new Set() : new Set(computerNames);
    });
  }, [selectedProgram]);

  const saveSpecificComputers = async () => {
    if (!selectedProgram || selectedComputerNames.size === 0) return;

    const computerNames = [...selectedComputerNames];
    const selectedComputers = selectedProgram.computers.filter((computer) =>
      selectedComputerNames.has(computer.computerName),
    );
    const isAllPendingComputersSelected = selectedComputers.length === selectedProgram.computers.length;

    try {
      // The permission endpoint retains its existing `serialNo` payload name.
      // The new report response identifies computers with `computer_name`.
      await insertProgramPrivilegesByComputer({
        programId: selectedProgram.programId,
        serialNo: computerNames,
      });
    } catch {
      setNotice({ message: "ไม่สามารถบันทึกสิทธิ์สำหรับเครื่องที่เลือกได้", severity: "error" });
      return;
    }

    setSpecificComputerPrograms((current) => {
      const program = {
        programId: selectedProgram.programId,
        programName: selectedProgram.programName,
        computers: selectedComputers,
      };
      const exists = current.some((item) => item.programId === program.programId);

      return exists
        ? current.map((item) => (item.programId === program.programId ? program : item))
        : [...current, program];
    });
    removePendingComputers(selectedProgram.programId, computerNames);
    invalidateReads(['programs']);
    if (isAllPendingComputersSelected) {
      setTotalPrograms((current) => (Number.isFinite(current) ? Math.max(0, current - 1) : current));
    }
    window.dispatchEvent(new Event("program-status-changed"));
    closeDetail();
    setNotice({
      message: isAllPendingComputersSelected
        ? "อนุญาตครบทุกเครื่องที่แจ้งแล้ว จึงนำรายการออกจาก Audit"
        : "บันทึกสิทธิ์แล้ว รายการยังคงแสดงเฉพาะเครื่องที่ยังไม่ได้รับอนุญาต",
      severity: "success",
    });
  };

  const confirmRevoke = () => {
    if (!revokeTarget) return;

    const { programId, programName, computer } = revokeTarget;
    const isNewAuditProgram = !groups.some((program) => program.programId === programId);
    setSpecificComputerPrograms((current) =>
      current
        .map((program) =>
          program.programId === programId
            ? {
                ...program,
                computers: program.computers.filter(
                  (item) => item.computerName !== computer.computerName,
                ),
              }
            : program,
        ),
    );
    setGroups((current) => {
      const existingProgram = current.find((program) => program.programId === programId);

      if (!existingProgram) {
        return [
          ...current,
          {
            programId,
            programName,
            violationType: 2,
            latestCreatedTime: computer.createdTime,
            computers: [computer],
          },
        ];
      }

      if (existingProgram.computers.some((item) => item.computerName === computer.computerName)) {
        return current;
      }

      return current.map((program) =>
        program.programId === programId
          ? { ...program, computers: [...program.computers, computer] }
          : program,
      );
    });
    invalidateReads(['programs']);
    if (isNewAuditProgram) {
      setTotalPrograms((current) => (Number.isFinite(current) ? current + 1 : current));
    }
    window.dispatchEvent(new Event("program-status-changed"));
    setRevokeTarget(null);
    setView(PROGRAM_REPORT_VIEWS.REVIEW);
    setNotice({ message: "ยกเลิกสิทธิ์ของเครื่องแล้ว รายการกลับไปแสดงในหน้าตรวจสอบ", severity: "success" });
  };

  const confirmRemoveProgramAudit = () => {
    if (!selectedProgram) return;

    const { programId, programName, computers } = selectedProgram;
    invalidateReads(['programs']);
    removePendingComputers(programId, computers.map((computer) => computer.computerName));
    setTotalPrograms((current) => (Number.isFinite(current) ? Math.max(0, current - 1) : current));
    window.dispatchEvent(new CustomEvent("program-status-changed", {
      detail: { removedProgramId: programId },
    }));
    setKeepConfirmOpen(false);
    closeDetail();
    setNotice({ message: `ถอน “${programName}” ออกจากรายการตรวจสอบแล้ว`, severity: "success" });
  };

  return (
    <Box sx={{ minHeight: "calc(100vh - 112px)", mx: { xs: -2, sm: -3 }, mt: { xs: -2, sm: -3 }, px: { xs: 2, sm: 3, lg: 4 }, py: { xs: 3, md: 3.5 }, bgcolor: COLORS.page }}>
      <Box sx={{ mx: "auto" }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={1.5}
          sx={{
            alignItems: { xs: "flex-start", md: "center" },
            justifyContent: "space-between",
            mb: 2.5,
          }}
        >
          <Box>
            <Typography sx={{ color: COLORS.ink, fontSize: "1.7rem", fontWeight: 800, letterSpacing: "-.35px" }}>
              {pageCopy.title} 
            </Typography>
            {pageCopy.subtitle && (
              <Typography sx={{ color: COLORS.muted, fontSize: "0.95rem", lineHeight: 1.55, mt: 0.6 }}>
                {pageCopy.subtitle}
              </Typography>
            )}
          </Box>
          <Button startIcon={<RefreshIcon />} onClick={() => window.dispatchEvent(new Event('program-status-changed'))}
            sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}>โหลดข้อมูลล่าสุด</Button>
        </Stack>

        <ProgramsReportNavigation view={view} onChange={setView} pendingCount={totalPrograms ?? groups.length} />

        {view === PROGRAM_REPORT_VIEWS.REVIEW && (
          <ProgramsReviewQueue
            activeComputerCount={activeComputerCount}
            activeFindingCount={filteredTotal}
            currentPage={validCurrentPage}
            groups={groups}
            isLoading={isLoadingPrograms || search.trim() !== debouncedSearch}
            loadError={queueError}
            onOpenProgram={openDetail}
            onPageChange={setCurrentPage}
            onPageSizeChange={(nextPageSize) => {
              setPageSize(nextPageSize);
              setCurrentPage(1);
            }}
            onSearchChange={(value) => {
              setSearch(value);
              setCurrentPage(1);
            }}
            pageSize={pageSize}
            search={search}
            violationTypeFilter={violationTypeFilter}
            onViolationTypeChange={(value) => { setViolationTypeFilter(value); setCurrentPage(1); }}
            totalItems={totalItems}
            visibleGroups={visibleGroups}
          />
        )}

        {view === PROGRAM_REPORT_VIEWS.ALL_COMPUTERS && <RequiredInstallProgramList key="optional" requiredInstall={false} initialPrograms={allComputerPrograms} />}

        {view === PROGRAM_REPORT_VIEWS.REQUIRED_INSTALL && <RequiredInstallProgramList key="required" />}

        {view === PROGRAM_REPORT_VIEWS.MASTER_PROGRAMS && <MasterProgramSelectionList />}

        {view === PROGRAM_REPORT_VIEWS.SPECIFIC_COMPUTERS && (
          <SpecificComputersProgramList programs={specificComputerPrograms} onRevoke={setRevokeTarget} />
        )}

        {view === PROGRAM_REPORT_VIEWS.EXPIRED_PROGRAMS && <ExpiredProgramsList />}
      </Box>

      <ProgramDetailsDrawer
        open={Boolean(selectedProgram) && detailStep === DETAIL_STEP.DETAILS}
        program={selectedProgram}
        onClose={closeDetail}
        onAllowAllComputers={allowAllComputers}
        onRequireAllComputers={requireAllComputers}
        onChooseSpecificComputers={openSpecificComputerStep}
        onKeepNotAllowed={() => setKeepConfirmOpen(true)}
      />

      <ProgramSpecificPermissionDialog
        open={Boolean(selectedProgram) && detailStep === DETAIL_STEP.SPECIFIC}
        program={selectedProgram}
        selectedComputerNames={selectedComputerNames}
        onClose={closeDetail}
        onBack={() => setDetailStep(DETAIL_STEP.DETAILS)}
        onSave={saveSpecificComputers}
        onToggleComputer={toggleComputer}
        onToggleAllComputers={toggleAllComputers}
      />

      <RemoveProgramAuditDialog
        open={keepConfirmOpen}
        program={selectedProgram}
        onClose={() => setKeepConfirmOpen(false)}
        onConfirm={confirmRemoveProgramAudit}
      />

      <RevokePermissionDialog
        open={Boolean(revokeTarget)}
        target={revokeTarget}
        onClose={() => setRevokeTarget(null)}
        onConfirm={confirmRevoke}
      />

      <Snackbar open={Boolean(notice)} autoHideDuration={3500} onClose={() => setNotice(null)}>
        <Alert onClose={() => setNotice(null)} severity={notice?.severity ?? "success"} variant="filled" sx={{ width: "100%" }}>
          {notice?.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default ProgramsReports;
