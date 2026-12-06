/**
 * Module: Business Admin App
 * File Purpose: Centralized Application Configuration.
 * WARNING: API_BASE_URL is currently hardcoded to a dev tunnel.
 * Used By: AuthContext, Services (subscriptionService, visitService, etc.)
 */

export const API_BASE_URL = "https://api.creatoo.co.in";

// export const API_BASE_URL = "http://localhost:9000";
// export const API_BASE_URL = "http://localhost:3000";

// You can add more config values here if needed
export const config = {
  baseUrl: API_BASE_URL,
  apiUrl: `${API_BASE_URL}/api`,
};

export default config;
