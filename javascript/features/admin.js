import { requests, requestEvents } from "../services/request-status.js";

export const initializeAdmin = () => {
  const dialog = document.getElementById("admin-panel");
  const body = dialog.querySelector("tbody");

  const render = () => {
    if (!dialog.open) return;
    const rows = Array.from(requests.values(), ({ label, url, status, lastSuccess }) => {
      const row = document.createElement("tr");
      const name = document.createElement("th");
      name.scope = "row";
      name.textContent = label;
      const endpoint = document.createElement("small");
      const { pathname, search } = new URL(url, location.href);
      endpoint.textContent = pathname + search;
      name.append(endpoint);
      row.append(name);
      const result = row.insertCell();
      result.textContent = status;
      result.dataset.status = status;
      return row;
    });
    body.replaceChildren(...rows);
  };

  document.getElementById("admin-trigger").addEventListener("click", () => {
    dialog.showModal();
    render();
  });
  requestEvents.addEventListener("change", render);
};
