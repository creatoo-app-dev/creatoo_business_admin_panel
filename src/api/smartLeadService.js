import axios from "axios";
import { API_BASE_URL } from "../config/appConfig";

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

const smartLeadService = {
  getInbox: async (tab = "all") => {
    const res = await api.get(`/smart-leads/business/inbox`, { params: { tab } });
    return res.data;
  },
  getLeadDetail: async (leadId) => {
    const res = await api.get(`/smart-leads/${leadId}`);
    return res.data;
  },
  markViewed: async (leadId) => {
    const res = await api.post(`/smart-leads/business/${leadId}/viewed`);
    return res.data;
  },
  submitQuotation: async (leadId, payload) => {
    const res = await api.post(`/smart-leads/business/${leadId}/quotation`, payload);
    return res.data;
  },
  withdrawQuotation: async (leadId) => {
    const res = await api.post(`/smart-leads/business/${leadId}/quotation/withdraw`);
    return res.data;
  },
  declineLead: async (leadId, reason) => {
    const res = await api.post(`/smart-leads/business/${leadId}/decline`, { reason });
    return res.data;
  },
  updateServiceStatus: async (leadId, status, reason) => {
    const res = await api.post(`/smart-leads/business/${leadId}/service-status`, {
      status,
      reason,
    });
    return res.data;
  },
  getMessages: async (leadId) => {
    const res = await api.get(`/smart-leads/${leadId}/messages`);
    return res.data;
  },
  sendMessage: async (leadId, message) => {
    const res = await api.post(`/smart-leads/${leadId}/messages`, { message });
    return res.data;
  },
};

export default smartLeadService;
