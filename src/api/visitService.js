import axios from "axios";
import { API_BASE_URL } from "../config/appConfig";

const BASE_URL = API_BASE_URL;

export const getVisitHistory = async () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      throw new Error("No authentication token found");
    }

    const response = await axios.get(`${BASE_URL}/api/visit/history`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    return response.data;
  } catch (error) {
    console.error("Error fetching visit history:", error);
    throw error;
  }
};

export const getCustomerSummary = async () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      throw new Error("No authentication token found");
    }

    const response = await axios.get(
      `${BASE_URL}/api/business/customerSummary`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      },
    );

    return response.data;
  } catch (error) {
    console.error("Error fetching customer summary:", error);
    throw error;
  }
};
