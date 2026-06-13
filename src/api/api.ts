import AsyncStorage from "@react-native-async-storage/async-storage";
import { BASE_URL, SERVICE } from "@/src/config/services";

export { BASE_URL, SERVICE };

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type RequestOptions = {
  method?: HttpMethod;
  body?: any;
  headers?: Record<string, string>;
  auth?: boolean; // ✅ IMPORTANT: allow skipping token
};
async function buildHeaders(isJson: boolean, auth: boolean) {
  const headers: Record<string, string> = {};

  // ✅ Always send guestKey
  const guestKey = await AsyncStorage.getItem("guestKey");
  if (guestKey) headers["X-guest-key"] = guestKey;

  if (auth) {
    const token = await AsyncStorage.getItem("token");
    if (token) headers.Authorization = `Bearer ${token}`;

    const userId = await AsyncStorage.getItem("userId");
    if (userId) headers["X-auth-user-id"] = userId;
  }

  if (isJson) headers["Content-Type"] = "application/json";
  return headers;
}

async function parseError(res: Response) {
  const text = await res.text();
  try {
    const json = JSON.parse(text);
    return json?.message ? json.message : text;
  } catch {
    return text;
  }
}

async function request<T>(
  serviceBaseUrl: string,
  endpoint: string,
  { method = "GET", body, headers: extraHeaders, auth = true }: RequestOptions = {}
): Promise<T> {
  const isFormData = body instanceof FormData;
  const headers = await buildHeaders(!isFormData, auth);
  const url = `${serviceBaseUrl}${endpoint}`;

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: {
        ...headers,
        ...(extraHeaders ?? {}),
      },
      body: body == null ? undefined : isFormData ? body : JSON.stringify(body),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Network request failed";
    throw new Error(`Cannot reach backend at ${url}. ${message}`);
  }

  if (!res.ok) {
    const msg = await parseError(res);
    throw new Error(msg || "Request failed");
  }

  if (res.status === 204) return null as T;
  return (await res.json()) as T;
}


/** ✅ Microservice APIs */
export  const getItemApi = <T>(endpoint: string, options?: RequestOptions) =>
  request<T>(SERVICE.ITEM, endpoint, options);

export const getPublicItemApi = <T>(endpoint: string, options?: RequestOptions) =>
  request<T>(SERVICE.ITEM, endpoint, { ...options, auth: false });
export const userApi = <T>(endpoint: string, options?: RequestOptions) =>
  request<T>(SERVICE.USER, endpoint, options);

export const orgApi = <T>(endpoint: string, options?: RequestOptions) =>
  request<T>(SERVICE.ORG, endpoint, options);

export const invoiceApi = <T>(endpoint: string, options?: RequestOptions) =>
  request<T>(SERVICE.INVOICE, endpoint, options);

