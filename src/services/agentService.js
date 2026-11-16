import { requestJson } from './httpClient';

/** Retrieves one page of Agent status records. */
export function getAgentStatuses({ limit, offset, computerName, serialNumber, dept, status, signal } = {}) {
  const query = new URLSearchParams();

  if (limit !== undefined) query.set('limit', String(limit));
  if (offset !== undefined) query.set('offset', String(offset));
  if (computerName) query.set('computer_name', computerName);
  if (serialNumber) query.set('serial_no', serialNumber);
  if (dept) query.set('dept', dept);
  if (status) query.set('status', status);

  const queryString = query.toString();
  return requestJson(`/agents/status${queryString ? `?${queryString}` : ''}`, { signal });
}

/** Retrieves the status totals displayed in the Agent summary cards. */
export function getAgentStatusTotals({ signal } = {}) {
  return requestJson('/agents/totals/status', { signal });
}


export function getAgentWaitingForRestart({ signal } = {}) {
  return requestJson('/agents/waiting-for-restart', { signal });
}
export function getAgentWaitingForUpdate({ signal } = {}) {
  return requestJson('/agents/waiting-for-update', { signal });
}