
const libraryData = getLibraryData();
const books = libraryData.books;

function getAvailableCopies(book) {
  const activeLoans = libraryData.loans.filter(loan =>
    loan.bookId === book.id &&
    loan.status === "Borrowed" &&
    !loan.returnDate
  );

  return Math.max(0, book.totalCopies - activeLoans.length);
}

function isAvailable(book) {
  return book.active && getAvailableCopies(book) > 0;
}

function cover(book, large = false) {
  return `
    <div class="cover${large ? " details-cover-art" : ""}">
      <img src="${encodeURI(book.cover)}" alt="Cover of ${book.title}">
    </div>
  `;
}

function card(book) {
  const available = isAvailable(book);

  return `
    <a class="book-card" href="book-details.html?id=${book.id}">
      ${cover(book)}
      <h3>${book.title}</h3>
      <p class="byline">${book.author}</p>
      <p class="availability ${available ? "" : "unavailable"}">
        ${available
          ? `Available (${getAvailableCopies(book)} copies)`
          : "Currently unavailable"}
      </p>
    </a>
  `;
}

function initHome() {
  const featured = document.querySelector("#featured-books");

  if (featured) {
    featured.innerHTML = books
      .filter(book => book.active)
      .slice(0, 4)
      .map(card)
      .join("");
  }
}

function initCatalog() {
  const list = document.querySelector("#catalog-books");
  if (!list) return;

  const input = document.querySelector("#catalog-search");
  const category = document.querySelector("#category-filter");
  const count = document.querySelector("#results-count");
  const empty = document.querySelector("#empty-state");

  [...new Set(books.filter(b => b.active).map(b => b.category))]
    .sort()
    .forEach(value => {
      category.insertAdjacentHTML(
        "beforeend",
        `<option value="${value}">${value}</option>`
      );
    });

  const params = new URLSearchParams(location.search);

  input.value = params.get("q") || "";
  category.value = params.get("category") || "";

  function render() {
    const term = input.value.trim().toLowerCase();
    const selectedCategory = category.value;

    const results = books.filter(book =>
      book.active &&
      (!selectedCategory || book.category === selectedCategory) &&
      [book.title, book.author, book.category]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );

    list.innerHTML = results.map(card).join("");

    count.textContent =
      `${results.length} book${results.length === 1 ? "" : "s"} found`;

    empty.hidden = results.length > 0;
  }

  input.addEventListener("input", render);
  category.addEventListener("change", render);

  render();
}

function initDetails() {
  const target = document.querySelector("#book-details");
  if (!target) return;

  const id = Number(new URLSearchParams(location.search).get("id"));
  const book = books.find(item => item.id === id && item.active);

  if (!book) {
    target.innerHTML = `
      <p class="empty-state">
        Book not found. Please return to the catalog.
      </p>
    `;
    return;
  }

  const available = isAvailable(book);

  target.innerHTML = `
    <section class="details-layout">
      <div class="details-cover">
        ${cover(book, true)}
      </div>

      <div class="details-copy">
        <p class="book-category">${book.category}</p>
        <h1>${book.title}</h1>
        <p class="author">by ${book.author}</p>

        <span class="status ${available ? "" : "unavailable"}">
          ${available
            ? `Available (${getAvailableCopies(book)} copies)`
            : "Currently unavailable"}
        </span>

        <p class="description">${book.description}</p>

        <div class="meta">
          <div><strong>Category</strong>${book.category}</div>
          <div><strong>Published</strong>${book.year}</div>
          <div><strong>Pages</strong>${book.pages}</div>
        </div>

        <button class="borrow-btn" ${available ? "" : "disabled"}>
          ${available ? "Request to borrow" : "Not available now"}
        </button>
      </div>
    </section>
  `;

  const button = target.querySelector(".borrow-btn");

  if (button) {
    button.addEventListener("click", () => {
      const loggedInId = localStorage.getItem("loggedInMember");

      if (!loggedInId) {
        sessionStorage.setItem(
          "redirectAfterLogin",
          window.location.href
        );

        window.location.href = "login.html";
        return;
      }

      const currentMemberId = Number(loggedInId);

      const member = libraryData.members.find(
        item => item.id === currentMemberId && item.active
      );

      if (!member) {
        localStorage.removeItem("loggedInMember");
        alert("Please log in with an active member account.");
        window.location.href = "login.html";
        return;
      }

      const alreadyRequested = libraryData.requests.some(request =>
        request.memberId === currentMemberId &&
        request.bookId === book.id &&
        request.status === "Pending"
      );

      if (alreadyRequested) {
        alert("You already have a pending request for this book.");
        return;
      }

      if (!isAvailable(book)) {
        alert("This book is currently unavailable.");
        return;
      }

      libraryData.requests.push({
        id: getNextId(libraryData.requests),
        memberId: currentMemberId,
        memberName: member.name,
        bookId: book.id,
        bookTitle: book.title,
        requestDate: new Date().toISOString().slice(0, 10),
        status: "Pending"
      });

      saveLibraryData(libraryData);

      button.textContent = "Request Sent";
      button.disabled = true;

      alert("Your borrowing request has been sent successfully.");
    });
  }

  const related = document.querySelector("#related-books");

  if (related) {
    related.innerHTML = books
      .filter(item => item.id !== book.id && item.active)
      .slice(0, 4)
      .map(card)
      .join("");
  }
}

initHome();
initCatalog();
initDetails();
