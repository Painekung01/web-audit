import { requestJson } from './httpClient';
import departments from '../../../windows-checklist-backend/departments.json';

const departmentBaseUrl = import.meta.env.VITE_HARDWARE_API_URL || 'http://192.168.16.40:3030/api/hardware';


export function getDepartments() {
  return departments;
  // return requestJson('/departmentAll', { baseUrl: departmentBaseUrl });
}
