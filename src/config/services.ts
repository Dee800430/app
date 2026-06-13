const DEFAULT_API_BASE_URL = "http://192.168.0.105:8080";

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

function normalizePath(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

function serviceUrl(envUrl: string | undefined, baseUrl: string, defaultPath: string) {
  if (envUrl?.trim()) return trimTrailingSlash(envUrl.trim());
  return `${baseUrl}${normalizePath(defaultPath)}`;
}

export const BASE_URL = trimTrailingSlash(
  process.env.EXPO_PUBLIC_API_BASE_URL?.trim() || DEFAULT_API_BASE_URL,
);

export const SERVICE = {
  USER: serviceUrl(
    process.env.EXPO_PUBLIC_USER_SERVICE_URL,
    BASE_URL,
    process.env.EXPO_PUBLIC_USER_SERVICE_PATH || "/user-service",
  ),
  ITEM: serviceUrl(
    process.env.EXPO_PUBLIC_ITEM_SERVICE_URL,
    BASE_URL,
    process.env.EXPO_PUBLIC_ITEM_SERVICE_PATH || "/item-service",
  ),
  INVOICE: serviceUrl(
    process.env.EXPO_PUBLIC_INVOICE_SERVICE_URL,
    BASE_URL,
    process.env.EXPO_PUBLIC_INVOICE_SERVICE_PATH || "/invoice-service",
  ),
  ORG: serviceUrl(
    process.env.EXPO_PUBLIC_ORG_SERVICE_URL,
    BASE_URL,
    process.env.EXPO_PUBLIC_ORG_SERVICE_PATH || "/organization-service",
  ),
} as const;

export const DISCOVERY = {
  EUREKA_SERVER_URL: process.env.EXPO_PUBLIC_EUREKA_SERVER_URL || "",
  EUREKA_CLIENT_NAME: process.env.EXPO_PUBLIC_EUREKA_CLIENT_NAME || "",
} as const;
