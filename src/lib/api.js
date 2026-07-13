import axios from "axios";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "";

export const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  withCredentials: true,
});

export const imageUrl = (caseId) => `${BACKEND_URL}/api/cases/${caseId}/image`;

export const videoSrc = (url) => (url?.startsWith("http") ? url : `${BACKEND_URL}${url}`);
