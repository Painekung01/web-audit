import { requestJson } from './httpClient';

export function getProgramPermissionComputers({ signal } = {}) {
  return requestJson('/computersAll', { signal });
}

export function getComputers({ limit, offset }) {
  const query = new URLSearchParams({limit, offset });
  return requestJson(`/computers?${query}`);
}

export function searchComputers({ fields, value }) {
  const query = new URLSearchParams({ fields, value });
  return requestJson(`/computers/search?${query}`);
}

export function getComputerTotal() {
  return requestJson('/computers/totals');
}

export function updateComputer(serialNumber, payload) {
  return requestJson(`/computers/${encodeURIComponent(serialNumber)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
