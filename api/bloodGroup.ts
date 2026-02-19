import { apiClient, endpoint } from "./apiClient";

/* GET (Active + Inactive by default, Deleted only when deleted=1) */
export const getBloodGroups = async (deleted = false) => {
  const url = deleted
    ? `${endpoint.getBloodGroups}?deleted=1`
    : endpoint.getBloodGroups;

  const response = await apiClient.get(url);
  return response.data;
};

/* CREATE */
export const createBloodGroup = async (data: any) => {
  const response = await apiClient.post(endpoint.createBloodGroup, data);
  return response.data;
};

/* UPDATE */
export const updateBloodGroup = async (id: string, data: any) => {
  const response = await apiClient.put(endpoint.updateBloodGroup(id), data);
  return response.data;
};

/* SOFT DELETE */
export const deleteBloodGroup = async (id: string) => {
  const response = await apiClient.delete(endpoint.deleteBloodGroup(id));
  return response.data;
};

/* ✅ RESTORE */
export const restoreBloodGroup = async (id: string) => {
  const response = await apiClient.put(
    endpoint.restoreBloodGroup(id)
  );
  return response.data;
};

/* ✅ PERMANENT DELETE (Force Delete) */
export const forceDeleteBloodGroup = async (id: string) => {
  const response = await apiClient.delete(
    endpoint.forceDeleteBloodGroup(id)
  );
  return response.data;
};
