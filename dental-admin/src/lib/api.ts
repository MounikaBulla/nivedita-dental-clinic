import * as SecureStore from "expo-secure-store";
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || "http://192.168.31.61:3000").replace(/\/$/, "");
const TOKEN_KEY = "nivedita_admin_token";
export async function saveToken(token: string) { await SecureStore.setItemAsync(TOKEN_KEY, token); }
export async function getToken() { return SecureStore.getItemAsync(TOKEN_KEY); }
export async function removeToken() { await SecureStore.deleteItemAsync(TOKEN_KEY); }
export async function apiRequest(path: string, init: RequestInit = {}) {
  const token = await getToken();
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  return fetch(`${API_URL}${path}`, { ...init, headers });
}
