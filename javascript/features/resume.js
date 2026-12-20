export const updateResumeTile = (resumePdfUrl) => {
  if (!resumePdfUrl) {
    return;
  }

  const grid = document.getElementById("grid");
  const insertionAnchor = document.getElementById("employment");
  const existingTile = document.getElementById("resume-tile");
  const previewImageUrl = "./assets/Asaf-Axelrod-Resume-preview.png";

  if (existingTile) {
    existingTile.querySelector(".resume-download-link").href = resumePdfUrl;
    existingTile.querySelector(".resume-preview-image").src = previewImageUrl;
    return;
  }

  const resumeTile = document.createElement("div");
  resumeTile.id = "resume-tile";
  resumeTile.className = "tile long-tile";
  resumeTile.innerHTML = `
    <div class="resume-actions">
      <h3>Resume</h3>
      <a class="resume-download-link" download target="_blank" rel="noreferrer" aria-label="Download resume">
        Download
      </a>
    </div>
    <div class="resume-preview-shell">
      <img class="resume-preview-image" src="${previewImageUrl}"
        alt="First page of Asaf Axelrod’s resume" loading="lazy">
    </div>
  `;
  resumeTile.querySelector(".resume-download-link").href = resumePdfUrl;

  if (insertionAnchor) {
    insertionAnchor.insertAdjacentElement("afterend", resumeTile);
    return;
  }

  grid.appendChild(resumeTile);
};
