import { backendBaseUrl } from "../config.js";
import { recordRequest } from "./request-status.js";

const readJson = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
  if (!response.ok) throw new Error(`Failed to load ${url}: ${response.status}`);
  return response.json();
};

export const fetchApi = async (label, url) => {
  recordRequest(url, label, "pending");
  try {
    const data = await readJson(url);
    recordRequest(url, label, "success");
    return data;
  } catch (error) {
    recordRequest(url, label, "fail");
    throw error;
  }
};

export const fetchBackend = async (label, path, fallbackUrl) => {
  try {
    return await fetchApi(label, `${backendBaseUrl}${path}`);
  } catch (error) {
    if (!fallbackUrl) throw error;
    return readJson(fallbackUrl);
  }
};

const goodreadsWidgets = {
  grid: ["Goodreads current shelf widget", "/review/grid_widget/"],
  activity: ["Goodreads activity widget", "/widgets/user_update_widget"],
  ratings: ["Goodreads ratings widget", "/review/custom_widget/"]
};

export const fetchGoodreadsWidgets = async (shelf) => {
  const sources = shelf === "read" ? ["ratings"] : ["grid", "activity"];
  const report = (source, status) => {
    const [label, path] = goodreadsWidgets[source];
    recordRequest(new URL(path, "https://www.goodreads.com").href, label, status);
  };
  const local = ["localhost", "127.0.0.1"].includes(location.hostname);
  const base = window.ASAFOS_BACKEND_URL ?? (local ? "http://127.0.0.1:3000" : backendBaseUrl);
  sources.forEach(source => report(source, "pending"));
  try {
    const data = await readJson(`${base}/api/goodreads?shelf=${shelf}`);
    for (const source of sources) {
      report(source, data.widgets?.[source] ?? "unavailable");
    }
    return data;
  } catch (error) {
    sources.forEach(source => report(source, "unavailable"));
    throw error;
  }
};
