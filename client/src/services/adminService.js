import axios from "axios";

const API_BASE_URL = "http://localhost:5000";

const getAuthHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
});

export const fetchDashboardStats = async (token) => {
  const response = await axios.get(`${API_BASE_URL}/api/admin/dashboard/stats`, {
    headers: getAuthHeaders(token),
  });

  return response.data;
};

export const fetchUsers = async (token, query = {}) => {
  const response = await axios.get(`${API_BASE_URL}/api/users`, {
    headers: getAuthHeaders(token),
    params: query,
  });

  return response.data;
};

export const fetchUserById = async (token, userId) => {
  const response = await axios.get(`${API_BASE_URL}/api/users/${userId}`, {
    headers: getAuthHeaders(token),
  });

  return response.data;
};

export const updateUserStatus = async (token, userId, status) => {
  const response = await axios.patch(
    `${API_BASE_URL}/api/users/${userId}/status`,
    { status },
    {
      headers: getAuthHeaders(token),
    }
  );

  return response.data;
};

export const deleteUserById = async (token, userId) => {
  const response = await axios.delete(`${API_BASE_URL}/api/users/${userId}`, {
    headers: getAuthHeaders(token),
  });

  return response.data;
};
