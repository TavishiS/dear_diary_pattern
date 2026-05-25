import axios from "axios";
import * as SecureStore from "expo-secure-store";

// Your laptop's LAN IP — the phone hits this.
// If you switch Wi-Fi, run `ipconfig getifaddr en0` on the laptop and update.
export const API_BASE = "http://10.228.8.67:8000";

export const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use(async (cfg) => {
  const token = await SecureStore.getItemAsync("diary_token");
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

export async function setToken(token: string | null) {
  if (token) await SecureStore.setItemAsync("diary_token", token);
  else await SecureStore.deleteItemAsync("diary_token");
}

export async function getToken() {
  return SecureStore.getItemAsync("diary_token");
}
