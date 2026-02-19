import axios from "axios";

/* 🔹 CHANGE THIS TO YOUR LOCAL SERVER IP */
export const baseURL = "http://192.168.52.93:8000/api";

/* 🔹 All endpoints in ONE file s */
export const endpoint = {
  /* Religion */
  getReligions: "/religions",
  createReligion: "/religions",
  updateReligion: (id: string) => `/religions/${id}`,
  deleteReligion: (id: string) => `/religions/${id}`,

  getDeletedReligions: "/religions/deleted",
  restoreReligion: (id: string) => `/religions/${id}/restore`,
  forceDeleteReligion: (id: string) => `/religions/${id}/force-delete`,

  /* Job Type */
  getJobTypes: "/job-types",
  createJobType: "/job-types",
  updateJobType: (id: string) => `/job-types/${id}`,
  deleteJobType: (id: string) => `/job-types/${id}`,

  // ✅ add these 3 (PUT/DEL exact routes must match Postman)
  getDeletedJobTypes: "/job-types?deleted",
  restoreJobType: (id: string) => `/job-types/${id}/restore`,
  forceDeleteJobType: (id: string) => `/job-types/${id}/force-delete`,

  /* Work Status */
  getWorkStatus: "/work-status",
  createWorkStatus: "/work-status",
  updateWorkStatus: (id: string) => `/work-status/${id}`,
  deleteWorkStatus: (id: string) => `/work-status/${id}`,

  getDeletedWorkStatus: "/work-status/deleted",
  restoreWorkStatus: (id: string) => `/work-status/${id}/restore`,
  forceDeleteWorkStatus: (id: string) => `/work-status/${id}/force-delete`,

  /* Department */
  getDepartments: "/departments",
  createDepartment: "/departments",
  updateDepartment: (id: string) => `/departments/${id}`,
  deleteDepartment: (id: string) => `/departments/${id}`,

  getDeletedDepartments: "/departments/deleted",
  restoreDepartment: (id: string) => `/departments/${id}/restore`,
  forceDeleteDepartment: (id: string) => `/departments/${id}/force-delete`,

  /* Designation */
  getDesignations: "/designations",
  createDesignation: "/designations",
  updateDesignation: (id: string) => `/designations/${id}`,
  deleteDesignation: (id: string) => `/designations/${id}`,
  restoreDesignation: (id: string) => `/designations/${id}/restore`,
  forceDeleteDesignation: (id: string) => `/designations/${id}/force-delete`,

  /* Blood Group */
  getBloodGroups: "/blood-groups",
  createBloodGroup: "/blood-groups",
  updateBloodGroup: (id: string) => `/blood-groups/${id}`,
  deleteBloodGroup: (id: string) => `/blood-groups/${id}`,

  restoreBloodGroup: (id: string) => `/blood-groups/${id}/restore`,
  forceDeleteBloodGroup: (id: string) => `/blood-groups/${id}/force-delete`,

};

export const apiClient = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});
