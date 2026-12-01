import { apiRequest } from "./apiClient.js";

export const getCompanies = (query, signal) => apiRequest(`/api/companies?${query}`, { signal });
export const getCompany = (id, signal) => apiRequest(`/api/companies/${encodeURIComponent(id)}`, { signal });

export function companyWebsite(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}
