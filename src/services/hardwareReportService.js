import { requestJson } from './httpClient';
import { cachedRead, mutateAndInvalidate } from './cachedRequests';

export function getHardwarePendingCounts({ signal } = {}) {
  return cachedRead('/hardware-reports/pending-counts', { signal, tags: ['hardware:ram', 'hardware:storage'] });
}

function reportPath(reportType, suffix) {
  if (!['ram', 'storage'].includes(reportType)) {
    throw new Error('Unsupported hardware report type');
  }

  return `/hardware-reports/${reportType}/${suffix}`;
}

export function getHardwarePendingReports(reportType, options = {}) {
  return requestJson(reportPath(reportType, 'pending'), options);
}

export function getHardwareChangeHistory(reportType, {
  limit = 10,
  offset = 0,
  search = '',
  signal,
} = {}) {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (search.trim()) params.set('search', search.trim());
  return requestJson(`${reportPath(reportType, 'history')}?${params.toString()}`, { signal });
}

export function getHardwareChangeHistoryByComputer(
  reportType,
  computerId,
  { limit = 12, offset = 0, signal } = {},
) {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  return requestJson(`${reportPath(reportType, `history/${computerId}`)}?${params.toString()}`, { signal });
}

export function approveHardwarePendingReport(reportType, auditId, options = {}) {
  return mutateAndInvalidate(reportPath(reportType, `audits/${auditId}`), {
    ...options,
    method: 'DELETE',
  }, [`hardware:${reportType}`]);
}

export function deleteHardwareHistory(reportType, computerId, hardwareId, options = {}) {
  return mutateAndInvalidate(reportPath(reportType, `history/${computerId}/${hardwareId}`), {
    ...options,
    method: 'DELETE',
  }, [`hardware:${reportType}`]);
}
