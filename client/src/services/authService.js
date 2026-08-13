import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api/auth";

const getAuthHeaders = (token) => {
  if (!token) {
    return {};
  }

  return {
    Authorization: `Bearer ${token}`,
  };
};

export const registerUser = async (payload) => {
  const response = await axios.post(`${API_BASE_URL}/register`, payload);
  return response.data;
};

export const loginUser = async (payload) => {
  const response = await axios.post(`${API_BASE_URL}/login`, payload);
  return response.data;
};

export const logoutUser = async () => {
  const response = await axios.post(`${API_BASE_URL}/logout`);
  return response.data;
};

export const fetchMe = async (token) => {
  const response = await axios.get(`${API_BASE_URL}/me`, {
    headers: getAuthHeaders(token),
  });

  return response.data;
};

export const checkAdminAccess = async (token) => {
  const response = await axios.get("http://localhost:5000/api/admin/test", {
    headers: getAuthHeaders(token),
  });

  return response.data;
};

export const checkStudentAccess = async (token) => {
  const response = await axios.get("http://localhost:5000/api/student/test", {
    headers: getAuthHeaders(token),
  });

  return response.data;
};
