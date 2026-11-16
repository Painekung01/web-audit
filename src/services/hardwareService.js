import { requestJson } from './httpClient';

const resourcePaths = {
  cpus: 'cpus', rams: 'rams', storages: 'storages', gpus: 'gpus',
  network: 'network', programs: 'programs', battery: 'battery', printer: 'printer',
  display:'display'
};

/** Fetch one hardware resource belonging to a computer. */
export function getComputerHardware(resource, computerId, options) {
  const path = resourcePaths[resource];
  if (!path) throw new Error(`Unsupported hardware resource: ${resource}`);
  return requestJson(`/${path}/${encodeURIComponent(computerId)}`, options);
}

//เรียก endpoint
//เช่น
// getCpus(id) → /cpus/:id
// getRams(id) → /rams/:id
// getStorages(id) → /storages/:id
// getGpus(id) → /gpus/:id
//ส่วน getComputerHardware(resource, computerId) เป็นฟังก์ชันกลางที่เมทอดข้างบนใช้ภายใน
export const getCpus = (computerId, options) => getComputerHardware('cpus', computerId, options);
export const getRams = (computerId, options) => getComputerHardware('rams', computerId, options);
export const getStorages = (computerId, options) => getComputerHardware('storages', computerId, options);
export const getGpus = (computerId, options) => getComputerHardware('gpus', computerId, options);
export const getNetwork = (computerId, options) => getComputerHardware('network', computerId, options);
export const getPrograms = (computerId, options) => getComputerHardware('programs', computerId, options);
export const getBattery = (computerId, options) => getComputerHardware('battery', computerId, options);
export const getPrinters = (computerId, options) => getComputerHardware('printer', computerId, options);
export const getDisplays = (computerId, options) => getComputerHardware('display', computerId, options)