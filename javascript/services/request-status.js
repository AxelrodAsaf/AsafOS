export const requests = new Map();
export const requestEvents = new EventTarget();

export const recordRequest = (url, label, status) => {
  const key = `asafos:last-success:${url}`;
  let lastSuccess = requests.get(url)?.lastSuccess ?? null;
  if (status === "success") lastSuccess = new Date().toISOString();

  try {
    if (status === "success") localStorage.setItem(key, lastSuccess);
    else lastSuccess = localStorage.getItem(key) ?? lastSuccess;
  } catch {
    // Keep the current session usable when browser storage is unavailable.
  }

  requests.set(url, { url, label, status, lastSuccess });
  requestEvents.dispatchEvent(new Event("change"));
};
