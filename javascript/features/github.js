import { fetchApi } from "../services/api.js";

const githubUsername = "AxelrodAsaf";

const buildLast7Days = () => {
  const days = [];
  const today = new Date();

  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date(today);
    day.setHours(0, 0, 0, 0);
    day.setDate(today.getDate() - offset);
    days.push(day.toISOString().slice(0, 10));
  }

  return days;
};

const buildGitHubActivityGeometry = (counts) => {
  if (!Array.isArray(counts) || counts.length === 0) {
    return { linePath: "", areaPath: "", axis: null };
  }

  const left = 2;
  const right = 98;
  const top = 52;
  const bottom = 98;
  const maxCount = Math.max(1, ...counts);

  const points = counts.map((count, index) => {
    const x = left + (index / Math.max(1, counts.length - 1)) * (right - left);
    const y = bottom - (count / maxCount) * (bottom - top);
    return [x, y];
  });

  const linePath = points
    .map(([x, y], index) => `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`)
    .join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1][0].toFixed(2)} ${bottom} L ${points[0][0].toFixed(2)} ${bottom} Z`;

  return {
    linePath,
    areaPath,
    axis: {
      x1: left,
      y1: bottom,
      x2: right,
      y2: bottom
    }
  };
};

const updateGitHubActivityChart = (events, repos) => {
  const last7Days = buildLast7Days();
  const countsByDay = new Map(last7Days.map((day) => [day, 0]));

  events.forEach((event) => {
    const day = event?.created_at?.slice(0, 10);

    if (day && countsByDay.has(day)) {
      countsByDay.set(day, countsByDay.get(day) + 1);
    }
  });

  repos.forEach((repo) => {
    const day = repo?.pushed_at?.slice(0, 10);

    if (day && countsByDay.has(day)) {
      countsByDay.set(day, countsByDay.get(day) + 1);
    }
  });

  const counts = last7Days.map((day) => countsByDay.get(day) ?? 0);
  const { linePath, areaPath, axis } = buildGitHubActivityGeometry(counts);
  const line = document.getElementById("github-activity-line");
  const area = document.getElementById("github-activity-area");
  const baseline = document.getElementById("github-activity-axis");

  if (line) {
    line.setAttribute("d", linePath);
  }

  if (area) {
    area.setAttribute("d", areaPath);
  }

  if (baseline && axis) {
    baseline.setAttribute("x1", axis.x1);
    baseline.setAttribute("y1", axis.y1);
    baseline.setAttribute("x2", axis.x2);
    baseline.setAttribute("y2", axis.y2);
  }
};

export const updateGitHubCard = async () => {
  const base = `https://api.github.com/users/${githubUsername}`;
  await Promise.all([
    fetchApi("GitHub profile", base).catch(() => null).then(profile => {
      for (const [id, label, count] of [
        ["github-followers", "Followers", profile?.followers],
        ["github-following", "Following", profile?.following],
        ["github-repos", "Repos", profile?.public_repos]
      ]) {
        document.getElementById(id).textContent = Number.isInteger(count) ? `${label}: ${count}` : "";
      }
    }),
    Promise.all([
      fetchApi("GitHub events", `${base}/events/public?per_page=100`).catch(() => []),
      fetchApi("GitHub repositories", `${base}/repos?per_page=100&sort=pushed`).catch(() => [])
    ]).then(([events, repos]) => updateGitHubActivityChart(
      Array.isArray(events) ? events : [],
      Array.isArray(repos) ? repos : []
    ))
  ]);
};
