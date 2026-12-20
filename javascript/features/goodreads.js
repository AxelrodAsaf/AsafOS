const defaultGoodreadsProfileUrl =
  "https://www.goodreads.com/user/show/200705407-asaf-axelrod";

export const updateGoodreadsCurrentBook = (book) => {
  const tile = document.getElementById("goodreads-current-tile");

  if (!tile) {
    return;
  }

  if (!book || !book.title || !book.imageUrl || !book.author) {
    tile.hidden = true;
    return;
  }

  tile.hidden = false;
  const bookLink = book.link || defaultGoodreadsProfileUrl;
  document.getElementById("goodreads-current-cover-link").href = bookLink;
  document.getElementById("goodreads-current-title-link").href = bookLink;
  document.getElementById("goodreads-current-cover").src = book.imageUrl;
  document.getElementById("goodreads-current-title").textContent = book.title;
  document.getElementById("goodreads-current-author").textContent = book.author;
};

const renderRatingStars = (rating) => {
  const fullStars = "★".repeat(Math.max(0, Math.min(5, rating)));
  const emptyStars = "☆".repeat(Math.max(0, 5 - rating));
  return `${fullStars}${emptyStars}`;
};

export const updateGoodreadsRatedBooks = (books) => {
  const tile = document.getElementById("goodreads-ratings-tile");
  const tableBody = document.querySelector("#goodreads-ratings-table tbody");

  if (!tile || !tableBody) {
    return;
  }

  const validBooks = (books ?? []).filter(
    (book) => book?.title && book?.imageUrl && book?.author && Number.isInteger(book.rating) && book.rating >= 1 && book.rating <= 5
  );

  if (validBooks.length === 0) {
    tile.hidden = true;
    tableBody.innerHTML = "";
    return;
  }

  tile.hidden = false;
  tableBody.innerHTML = "";

  validBooks.forEach((book) => {
    const row = document.createElement("tr");
    const link = document.createElement("a");
    link.href = book.link || defaultGoodreadsProfileUrl;
    link.target = "_blank";
    link.rel = "noreferrer";
    const title = link.cloneNode(false);
    title.className = "goodreads-book-title";
    title.textContent = book.title;

    const cover = new Image();
    cover.src = book.imageUrl;
    cover.alt = book.title;
    link.append(cover);
    row.insertCell().append(link);

    const author = document.createElement("div");
    author.className = "goodreads-book-author";
    author.textContent = book.author;
    const rating = document.createElement("div");
    rating.className = "goodreads-book-rating";
    rating.textContent = renderRatingStars(book.rating);
    row.insertCell().append(title, author, rating);
    tableBody.appendChild(row);
  });
};
