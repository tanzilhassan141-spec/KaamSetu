
const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api")
    .replace(/\/$/, "");

// Common function for all backend requests
export async function apiRequest(endpoint, options = {}) {
  const token = sessionStorage.getItem("kaamsetu_token");

  const headers = {
    ...options.headers,
  };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      "Cannot connect to KaamSetu server. Please check the backend."
    );
  }

  const data = await response.json().catch(() => ({
    success: false,
    message: "Invalid server response",
  }));

  if (!response.ok) {
    throw new Error(
      data.message || `Request failed with status ${response.status}`
    );
  }

  return data;
}

// Authentication APIs
export const authAPI = {
  register: (userData) =>
    apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    }),

  login: (credentials) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),
};

// Booking APIs
export const bookingAPI = {
  create: (bookingData) =>
    apiRequest("/bookings", {
      method: "POST",
      body: JSON.stringify(bookingData),
    }),

  getMyBookings: () =>
    apiRequest("/bookings/mine"),

  getProviderRequests: (status) =>
    apiRequest(
      `/bookings/provider/requests${
        status ? `?status=${encodeURIComponent(status)}` : ""
      }`
    ),

  updateStatus: (bookingId, status) =>
    apiRequest(`/bookings/${bookingId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  cancel: (bookingId) =>
    apiRequest(`/bookings/${bookingId}/cancel`, {
      method: "PATCH",
    }),
};

export const professionalAPI={list:()=>apiRequest('/bookings/providers'),get:()=>apiRequest('/bookings/provider/profile'),save:profile=>apiRequest('/bookings/provider/profile',{method:'PATCH',body:JSON.stringify(profile)}),savePhoto:photo=>apiRequest('/bookings/provider/photo',{method:'PATCH',body:JSON.stringify({photo})})};
export const customerAPI={get:()=>apiRequest('/auth/customer/profile'),save:profile=>apiRequest('/auth/customer/profile',{method:'PATCH',body:JSON.stringify(profile)})};
