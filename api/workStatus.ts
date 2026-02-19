import { apiClient, endpoint } from "./apiClient";

export type Status = "Active" | "Inactive";

export type WorkStatusAPI = {
  id: string;
  work_status_code: string;
  work_status_name: string;
  description?: string | null;
  status: Status;
  deleted_at?: string | null;
};

const unwrapList = (resData: any) => resData?.data ?? resData;

export async function getWorkStatus(): Promise<WorkStatusAPI[]> {
  const res = await apiClient.get(endpoint.getWorkStatus);
  return unwrapList(res.data) ?? [];
}

export async function getDeletedWorkStatus(): Promise<WorkStatusAPI[]> {
  const res = await apiClient.get(endpoint.getDeletedWorkStatus);
  return unwrapList(res.data) ?? [];
}

export async function createWorkStatus(payload: {
  work_status_code: string;
  work_status_name: string;
  description?: string;
  status: Status;
}) {
  const res = await apiClient.post(endpoint.createWorkStatus, payload);
  return res.data;
}

export async function updateWorkStatus(
  id: string,
  payload: {
    work_status_code: string;
    work_status_name: string;
    description?: string;
    status: Status;
  }
) {
  const res = await apiClient.put(endpoint.updateWorkStatus(id), payload);
  return res.data;
}

export async function deleteWorkStatus(id: string) {
  const res = await apiClient.delete(endpoint.deleteWorkStatus(id));
  return res.data;
}

export async function restoreWorkStatus(id: string) {
  const res = await apiClient.put(endpoint.restoreWorkStatus(id));
  return res.data;
}

export async function forceDeleteWorkStatus(id: string) {
  const res = await apiClient.delete(endpoint.forceDeleteWorkStatus(id));
  return res.data;
}
