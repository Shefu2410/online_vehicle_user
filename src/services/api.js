import axios from "axios";

const BASE = "http://localhost:8000";
axios.defaults.withCredentials = true;

// ── Auth ──────────────────────────────────────────────────────────────────────
export const signup        = (data) => axios.post(`${BASE}/signup`, data);
export const login         = (data) => axios.post(`${BASE}/login`, data);
export const logout        = ()     => axios.get(`${BASE}/logout`);
export const getSession    = ()     => axios.get(`${BASE}/session`);
export const changePassword = (data) => axios.post(`${BASE}/changePassword`, data);

// ── Public ────────────────────────────────────────────────────────────────────
export const getAreas        = ()       => axios.get(`${BASE}/areas`);
export const getVehicleTypes = ()       => axios.get(`${BASE}/vehicleTypes`);
export const getVehicles     = (params) => axios.get(`${BASE}/vehicles`, { params });
export const getVehicleDetails = (id)  => axios.get(`${BASE}/vehicles/${id}`);
export const getFeedbacks    = ()       => axios.get(`${BASE}/feedbacks`);

// ── User ──────────────────────────────────────────────────────────────────────
export const getProfile    = ()     => axios.get(`${BASE}/user/profile`);
export const updateProfile = (data) => axios.post(`${BASE}/user/updateProfile`, data);  // FormData
export const placeBooking  = (data) => axios.post(`${BASE}/user/placeBooking`, data);
export const myBookings    = ()     => axios.get(`${BASE}/user/myBookings`);
export const cancelBooking = (data) => axios.post(`${BASE}/user/cancelBooking`, data);
export const genOrderId    = (data) => axios.post(`${BASE}/user/genOrderId`, data);
export const verifyPayment = (data) => axios.post(`${BASE}/user/verifyPayment`, data);
export const addFeedback   = (data) => axios.post(`${BASE}/user/addFeedback`, data);
