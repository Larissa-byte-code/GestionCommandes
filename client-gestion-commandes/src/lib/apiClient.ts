import axios from "axios";

const configuredApiUrl =
  import.meta.env.VITE_API_URL || "http://localhost:5275";
const apiOrigin = configuredApiUrl
  .replace(/\/+$/, "")
  .replace(/\/api$/i, "");

export const apiClient = axios.create({
  baseURL: apiOrigin,
  headers: { Accept: "application/json" },
});
