// api/designation.ts
import { apiClient, endpoint } from "./apiClient";

/* LIST (active OR deleted) */
export const getDesignations = async (deleted = false) => {
  const url = deleted ? `${endpoint.getDesignations}/deleted` : endpoint.getDesignations;
  const response = await apiClient.get(url);
  return response.data; // { success, message, data: [...] }
};

/* CREATE */
export const createDesignation = async (data: {
  designation_code: string;
  designation_name: string;
  department_id: string; // UUID/string
  description?: string | null;
  status: 1 | 0;
}) => {
  const response = await apiClient.post(endpoint.createDesignation, data);
  return response.data;
};

/* UPDATE */
export const updateDesignation = async (
  id: string,
  data: {
    designation_code: string;
    designation_name: string;
    department_id: string;
    description?: string | null;
    status: 1 | 0;
  }
) => {
  const response = await apiClient.put(endpoint.updateDesignation(id), data);
  return response.data;
};

/* DELETE (soft delete) */
export const deleteDesignation = async (id: string) => {
  const response = await apiClient.delete(endpoint.deleteDesignation(id));
  return response.data;
};

/* RESTORE */
export const restoreDesignation = async (id: string) => {
  const response = await apiClient.put(endpoint.restoreDesignation(id));
  return response.data;
};

/* FORCE DELETE */
export const forceDeleteDesignation = async (id: string) => {
  const response = await apiClient.delete(endpoint.forceDeleteDesignation(id));
  return response.data;
};
