import { apiClient, endpoint } from "./apiClient";

export type Status = "Active" | "Inactive";

export type JobTypeAPI = {
  id: string;
  job_type_code: string;
  job_type_name: string;
  description?: string | null;
  status: Status;
  deleted_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

const unwrapList = (resData: any) => resData?.data ?? resData;

export async function getJobTypes(): Promise<JobTypeAPI[]> {
  const res = await apiClient.get(endpoint.getJobTypes);
  return unwrapList(res.data) ?? [];
}

export async function getDeletedJobTypes(): Promise<JobTypeAPI[]> {
  const res = await apiClient.get(endpoint.getDeletedJobTypes);
  return unwrapList(res.data) ?? [];
}

export async function createJobType(payload: {
  job_type_code: string;
  job_type_name: string;
  description?: string;
  status: Status;
}) {
  const res = await apiClient.post(endpoint.createJobType, payload);
  return res.data;
}

export async function updateJobType(
  id: string,
  payload: {
    job_type_code: string;
    job_type_name: string;
    description?: string;
    status: Status;
  }
) {
  const res = await apiClient.put(endpoint.updateJobType(id), payload);
  return res.data;
}

export async function deleteJobType(id: string) {
  const res = await apiClient.delete(endpoint.deleteJobType(id));
  return res.data;
}

export async function restoreJobType(id: string) {
  const res = await apiClient.put(endpoint.restoreJobType(id));
  return res.data;
}

export async function forceDeleteJobType(id: string) {
  const res = await apiClient.delete(endpoint.forceDeleteJobType(id));
  return res.data;
}
