import { cachedRead, mutateAndInvalidate } from './cachedRequests';

const readPrograms = (path, options = {}) => cachedRead(path, { ...options, tags: ['programs'] });
const mutatePrograms = (path, options) => mutateAndInvalidate(path, options, ['programs']);

export function getProgramAuditPage({ limit = 5, offset = 0, search = '', violationType, signal } = {}) {
  const query = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (search.trim()) query.set('search', search.trim());
  if ([1, 2, 3, 4].includes(Number(violationType))) query.set('violationType', String(violationType));
  return readPrograms(`/audit/program-page?${query}`, { signal });
}

export function getProgramsReports({ limit = 5, offset = 0, search = "", violationType, signal } = {}) {
  const query = new URLSearchParams({ limit: String(limit), offset: String(offset) });

  if (search.trim()) {
    query.set("search", search.trim());
  }

  if ([1, 2, 3, 4].includes(Number(violationType))) {
    query.set("violationType", String(violationType));
  }

  return readPrograms(`/audit/report-programs?${query}`, { signal });
}

export function getTotalAuditPrograms({ search = "", violationType, signal } = {}) {
  const query = new URLSearchParams();

  if (search.trim()) {
    query.set("search", search.trim());
  }

  if ([1, 2, 3, 4].includes(Number(violationType))) {
    query.set("violationType", String(violationType));
  }

  const suffix = query.size ? `?${query}` : "";
  return readPrograms(`/audit/total-programs${suffix}`, { signal });
}

export function getAllComputersProgramReports({ signal } = {}) {
  return readPrograms('/program-reports/all-computers', { signal });
}

export function getRequiredInstallPrograms({ signal } = {}) {
  return readPrograms('/program-reports/required-install', { signal });
}

export function getSpecificComputersProgramReports({ signal } = {}) {
  return readPrograms('/program-reports/specific-computers', { signal });
}

export function getAllMasterPrograms({ limit, offset, signal } = {}) {
  const query = new URLSearchParams();

  if (Number.isInteger(limit)) query.set("limit", String(limit));
  if (Number.isInteger(offset)) query.set("offset", String(offset));

  const suffix = query.size ? `?${query}` : "";
  return readPrograms(`/program-reports/master-programs${suffix}`, { signal });
}

export function getTotalMasterPrograms({ signal } = {}) {
  return readPrograms('/program-reports/master-programs/total', { signal });
}

export function getExpiredMasterPrograms({ signal } = {}) {
  return readPrograms('/program-reports/expired-programs', { signal });
}

export function expireProgram(programId) {
  return mutatePrograms(`/programs/${programId}/expire`, {
    method: 'PUT',
  });
}

export function activateProgram(programId) {
  return mutatePrograms(`/programs/${programId}/activate`, {
    method: 'PUT',
  });
}

export function allowProgramForAllComputers(programId) {
  return mutatePrograms(`/program-privileges/${programId}/all-computers`, {
    method: 'PUT',
  });
}

export function requireProgramOnAllComputers(programId) {
  return mutatePrograms(`/program-privileges/${programId}/require-all-computers`, {
    method: 'PUT',
  });
}

export function revokeProgramForAllComputers(programId) {
  return mutatePrograms(`/program-privileges/${programId}/revoke-all-computers`, {
    method: 'PUT',
  });
}

export function revokeProgramForSpecificComputers(programId) {
  return mutatePrograms(`/program-privileges/${programId}/revoke-specific-computers`, {
    method: 'PUT',
  });
}

export function removeProgramAudit(programId, violationType) {
  const query = violationType === 1 ? "?violationType=1" : "";

  return mutatePrograms(`/program-reports/${programId}/audit${query}`, {
    method: 'DELETE',
  });
}

export function revokeProgramPrivilege({ programId, serialNo }) {
  if (!serialNo?.trim()) {
    throw new Error('serialNo is required');
  }

  return mutatePrograms(
    `/program-privileges/${programId}/${encodeURIComponent(serialNo.trim())}`,
    { method: 'DELETE' },
  );
}
export function insertProgramPrivilegesByComputer(payload) {
  return mutatePrograms('/program-privileges', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
