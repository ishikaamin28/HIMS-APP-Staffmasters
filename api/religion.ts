import { apiClient, endpoint } from "./apiClient";

/* GET (Active + Inactive) */
export const getReligions = async () => {
  const response = await apiClient.get(endpoint.getReligions);
  return response.data; // { success, message, data: [...] }
};

/* GET Deleted Only */
export const getDeletedReligions = async () => {
  const response = await apiClient.get(endpoint.getDeletedReligions);
  return response.data;
};

/* CREATE */
export const createReligion = async (data: any) => {
  const response = await apiClient.post(endpoint.createReligion, data);
  return response.data;
};

/* UPDATE */
export const updateReligion = async (id: string, data: any) => {
  const response = await apiClient.put(endpoint.updateReligion(id), data);
  return response.data;
};

/* SOFT DELETE */
export const deleteReligion = async (id: string) => {
  const response = await apiClient.delete(endpoint.deleteReligion(id));
  return response.data;
};

/* RESTORE (Undo soft delete) */
export const restoreReligion = async (id: string) => {
  const response = await apiClient.put(endpoint.restoreReligion(id));
  return response.data;
};

/* FORCE DELETE (Permanent delete) */
export const forceDeleteReligion = async (id: string) => {
  const response = await apiClient.delete(endpoint.forceDeleteReligion(id));
  return response.data;
};
