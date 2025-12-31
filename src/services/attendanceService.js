import apiClient from "./api";

export const markDayStart = async (userId, lat, lon, location) => {
  const response = await apiClient.post("/engineer/attendance", {
    userId,
    type: "DAYSTART",
    lat,
    lon,
    location,
  });
  return response.data;
};

export const markDayEnd = async (userId, lat, lon, location) => {
  const response = await apiClient.post("/engineer/attendance", {
    userId,
    type: "DAYEND",
    lat,
    lon,
    location,
  });
  return response.data;
};

export const applyLeave = async (userId, reason, customReason, leaveDays) => {
  const response = await apiClient.post("/engineer/attendance", {
    userId,
    type: "LEAVE",
    reason,
    custom_reason: customReason,
    leaveDays,
  });
  return response.data;
};

export const getJobs = async (userId, type = "PENDING") => {
  const response = await apiClient.post("/engineer/jobs", {
    userId,
    type,
  });
  return response.data;
};

export const findRealJob = async (jobId) => {
  const response = await apiClient.post("/engineer/find-real-job", {
    jobId,
  });
  return response.data;
};

export const proceedToJob = async (
  userId,
  jobId,
  jobType,
  lat,
  lon,
  location
) => {
  const response = await apiClient.post("/engineer/attendance", {
    userId,
    type: "PROCEED",
    jobId,
    jobType,
    lat,
    lon,
    location,
  });
  return response.data;
};

export const checkInJob = async (
  userId,
  jobId,
  jobType,
  lat,
  lon,
  location,
  km
) => {
  const response = await apiClient.post("/engineer/attendance", {
    userId,
    type: "CHECKIN",
    jobId,
    jobType,
    lat,
    lon,
    location,
    km,
  });
  return response.data;
};

export const holdJob = async (
  userId,
  jobId,
  jobType,
  lat,
  lon,
  location,
  holdDuration
) => {
  const response = await apiClient.post("/engineer/attendance", {
    userId,
    type: "HOLD",
    jobId,
    jobType,
    lat,
    lon,
    location,
    holdDuration,
  });
  return response.data;
};

export const resumeJob = async (userId, jobId, jobType, lat, lon, location) => {
  const response = await apiClient.post("/engineer/resume-job", {
    userId,
    jobId,
    jobType,
    lat,
    lon,
    location,
  });
  return response.data;
};

export const backFromJob = async (
  userId,
  jobId,
  jobType,
  lat,
  lon,
  location,
  km,
  reason,
  customReason
) => {
  const response = await apiClient.post("/engineer/attendance", {
    userId,
    type: "BACK",
    jobId,
    jobType,
    lat,
    lon,
    location,
    km,
    reason,
    custom_reason: customReason,
  });
  return response.data;
};

export const closeJob = async (jobData) => {
  const response = await apiClient.post("/engineer/close-job", jobData);
  return response.data;
};
