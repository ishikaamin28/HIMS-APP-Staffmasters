// api/department.ts
import { apiClient, endpoint } from "./apiClient";

export type DepartmentStatus = 0 | 1; // backend uses 1/0 in your Postman

export type DepartmentPayload = {
  department_name: string;
  department_code: string;
  description?: string | null;
  status: DepartmentStatus; // 1 = Active, 0 = Inactive
};

/* ✅ GET ACTIVE (not deleted) */
export async function getDepartments() {
  const res = await apiClient.get(endpoint.getDepartments);
  return res.data; // { success, message, data: [...] }
}

/* ✅ GET DELETED */
export async function getDeletedDepartments() {
  const res = await apiClient.get(endpoint.getDeletedDepartments);
  return res.data;
}

/* ✅ CREATE */
export async function createDepartment(payload: DepartmentPayload) {
  const res = await apiClient.post(endpoint.createDepartment, payload);
  return res.data;
}

/* ✅ UPDATE */
export async function updateDepartment(id: string, payload: DepartmentPayload) {
  const res = await apiClient.put(endpoint.updateDepartment(id), payload);
  return res.data;
}

/* ✅ SOFT DELETE */
export async function deleteDepartment(id: string) {
  const res = await apiClient.delete(endpoint.deleteDepartment(id));
  return res.data;
}

/* ✅ RESTORE */
export async function restoreDepartment(id: string) {
  const res = await apiClient.put(endpoint.restoreDepartment(id));
  return res.data;
}

/* ✅ FORCE DELETE (PERMANENT) */
export async function forceDeleteDepartment(id: string) {
  const res = await apiClient.delete(endpoint.forceDeleteDepartment(id));
  return res.data;
}
