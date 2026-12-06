const libraryData = getLibraryData();

let books = libraryData.books;
let members = libraryData.members;
let requests = libraryData.requests;
let loans = libraryData.loans;
let notifications = libraryData.notifications;

const DAILY_FINE = 5;
const BORROWING_DAYS = 14;

let selectedLoan = null;

function saveAll() {
  saveLibraryData(libraryData);
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toDate(value) {
  return new Date(`${value}T00:00:00`);
}

function daysBetween(start, end) {
  return Math.floor((toDate(end) - toDate(start)) / (1000 * 60 * 60 * 24));
}

function getToday() {
  return formatDate(new Date());
}

function getLoanInfo(loan) {
  const today = getToday();
  const endDate = loan.returnDate || today;
  const lateDays = Math.max(0, daysBetween(loan.dueDate, endDate));
  const fine = lateDays * DAILY_FINE;

  return { lateDays, fine };
}

function findBook(id) {
  return books.find(book => book.id === Number(id));
}

function findMember(id) {
  return members.find(member => member.id === Number(id));
}

function findLoan(id) {
  return loans.find(loan => loan.id === Number(id));
}

function getAvailableCopies(book) {
  const activeLoans = loans.filter(
    loan => loan.bookId === book.id && loan.status === "Borrowed"
  ).length;

  return Math.max(0, book.totalCopies - activeLoans);
}


function addBook() {
  const titleInput = document.getElementById("bookTitle");
  const copiesInput = document.getElementById("bookCopies");

  const title = titleInput.value.trim();
  const totalCopies = Number(copiesInput.value);

  if (!title || !Number.isInteger(totalCopies) || totalCopies < 1) {
    alert("Please enter a valid book title and number of copies.");
    return;
  }

  const existingBook = books.some(
    book => book.title.toLowerCase() === title.toLowerCase()
  );

  if (existingBook) {
    alert("This book already exists.");
    return;
  }

  books.push({
    id: getNextId(books),
    title,
    author: "Unknown",
    category: "General",
    year: "",
    pages: "",
    cover: "",
    description: "",
    totalCopies,
    active: true
  });

  saveAll();

  titleInput.value = "";
  copiesInput.value = "";

  showAll();

  alert("Book added successfully.");
}

function showBooks() {
  const table = document.getElementById("booksTable");
  if (!table) return;

  table.innerHTML = books.map(book => `
    <tr>
      <td>${book.id}</td>
      <td>${book.title}</td>
      <td>${book.author}</td>
      <td>${book.category}</td>
      <td>${getAvailableCopies(book)} / ${book.totalCopies}</td>
      <td>
        <button onclick="editBook(${book.id})">Edit</button>
        <button onclick="removeBook(${book.id})">Remove</button>
      </td>
    </tr>
  `).join("");
}

function editBook(id) {
  const book = findBook(id);
  if (!book) return;

  const title = prompt("Enter new title:", book.title);
  if (title === null) return;

  const author = prompt("Enter new author:", book.author);
  if (author === null) return;

  const category = prompt("Enter new category:", book.category);
  if (category === null) return;

  const copies = prompt("Enter total copies:", book.totalCopies);
  if (copies === null) return;

  const totalCopies = Number(copies);

  if (!title.trim() || !author.trim() || !category.trim() || totalCopies < 1) {
    alert("Invalid book information.");
    return;
  }

  const activeLoans = loans.filter(
    loan => loan.bookId === book.id && loan.status === "Borrowed"
  ).length;

  if (totalCopies < activeLoans) {
    alert("Total copies cannot be less than currently borrowed copies.");
    return;
  }

  book.title = title.trim();
  book.author = author.trim();
  book.category = category.trim();
  book.totalCopies = totalCopies;

  saveAll();
  showAll();
}

function removeBook(id) {
  const book = findBook(id);
  if (!book) return;

  const hasActiveLoan = loans.some(
    loan => loan.bookId === book.id && loan.status === "Borrowed"
  );

  if (hasActiveLoan) {
    alert("Cannot remove a book that has active loans.");
    return;
  }

  if (!confirm("Are you sure you want to remove this book?")) return;

  books = books.filter(item => item.id !== book.id);
  libraryData.books = books;

  saveAll();
  showAll();
}

function showRequestOptions() {
  const select = document.getElementById("requestBook");
  if (!select) return;

  select.innerHTML = books
    .filter(book => book.active)
    .map(book => `
      <option value="${book.id}">
        ${book.title} (${getAvailableCopies(book)} available)
      </option>
    `).join("");
}

function addRequest() {
  const memberId = Number(document.getElementById("requestMember").value);
  const bookId = Number(document.getElementById("requestBook").value);

  const member = findMember(memberId);
  const book = findBook(bookId);

  if (!member || !member.active || !book || !book.active) {
    alert("Invalid member or book.");
    return;
  }

  if (getAvailableCopies(book) < 1) {
    alert("This book is currently unavailable.");
    return;
  }

  const alreadyRequested = requests.some(request =>
    request.memberId === memberId &&
    request.bookId === bookId &&
    request.status === "Pending"
  );

  if (alreadyRequested) {
    alert("This member already has a pending request for this book.");
    return;
  }

  requests.push({
    id: getNextId(requests),
    memberId,
    memberName: member.name,
    bookId,
    bookTitle: book.title,
    requestDate: getToday(),
    status: "Pending"
  });

  saveAll();
  showAll();
  alert("Borrowing request added successfully.");
}

function showRequests() {
  const table = document.getElementById("requestsTable");
  if (!table) return;

  table.innerHTML = requests.map(request => `
    <tr>
      <td>${request.id}</td>
      <td>${request.memberName}</td>
      <td>${request.bookTitle}</td>
      <td>${request.requestDate}</td>
      <td>${request.status}</td>
      <td>
        ${request.status === "Pending" ? `
          <button onclick="approveRequest(${request.id})">Approve</button>
          <button onclick="rejectRequest(${request.id})">Reject</button>
        ` : ""}
      </td>
    </tr>
  `).join("");
}

function approveRequest(id) {
  const request = requests.find(item => item.id === Number(id));
  if (!request || request.status !== "Pending") return;

  const book = findBook(request.bookId);
  const member = findMember(request.memberId);

  if (!book || !book.active || !member || !member.active) {
    alert("Book or member is unavailable.");
    return;
  }

  if (getAvailableCopies(book) < 1) {
    alert("No available copies for this book.");
    return;
  }

  const borrowDate = getToday();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + BORROWING_DAYS);

  loans.push({
    id: getNextId(loans),
    requestId: request.id,
    memberId: member.id,
    memberName: member.name,
    bookId: book.id,
    bookTitle: book.title,
    borrowDate,
    dueDate: formatDate(dueDate),
    returnDate: null,
    status: "Borrowed",
    fine: 0
  });

  request.status = "Approved";

  saveAll();
  showAll();
  alert("Request approved and loan created successfully.");
}

function rejectRequest(id) {
  const request = requests.find(item => item.id === Number(id));
  if (!request || request.status !== "Pending") return;

  request.status = "Rejected";

  notifications.push({
    id: getNextId(notifications),
    memberId: request.memberId,
    message: `Your request for ${request.bookTitle} was rejected.`,
    date: getToday(),
    loanId: null
  });

  saveAll();
  showAll();
  alert("Request rejected.");
}



function searchLoan() {
  const input = document.getElementById("loanId");
  const details = document.getElementById("loanDetails");
  const message = document.getElementById("returnMessage");

  if (!input || !details || !message) return;

  const value = input.value.trim();

  selectedLoan = loans.find(loan =>
    loan.status === "Borrowed" &&
    String(loan.id) === value
  );

  if (!selectedLoan) {
    details.innerHTML = "";
    message.innerHTML = '<span class="error">No active loan found.</span>';
    return;
  }

  details.innerHTML = `
    <div class="success">
      <p>Loan ID: ${selectedLoan.id}</p>
      <p>Member: ${selectedLoan.memberName}</p>
      <p>Book: ${selectedLoan.bookTitle}</p>
      <p>Borrow Date: ${selectedLoan.borrowDate}</p>
      <p>Due Date: ${selectedLoan.dueDate}</p>
    </div>
  `;

  message.innerHTML = "";
}



function returnBook() {
  if (!selectedLoan || selectedLoan.status !== "Borrowed") {
    alert("Please search for an active loan first.");
    return;
  }

  const loanToReturn = selectedLoan;

  loanToReturn.returnDate = getToday();
  loanToReturn.status = "Returned";

  const info = getLoanInfo(loanToReturn);
  loanToReturn.fine = info.fine;

  saveAll();

  const details = document.getElementById("loanDetails");
  const message = document.getElementById("returnMessage");

  if (details) {
    details.innerHTML = `
      <div class="success">
        <p>Loan ID: ${loanToReturn.id}</p>
        <p>Member: ${loanToReturn.memberName}</p>
        <p>Book: ${loanToReturn.bookTitle}</p>
        <p>Return Date: ${loanToReturn.returnDate}</p>
        <p>Fine: ${loanToReturn.fine} EGP</p>
      </div>
    `;
  }

  if (message) {
    message.innerHTML = `
      <span class="success">
        Book returned successfully. Fine: ${loanToReturn.fine} EGP
      </span>
    `;
  }

  selectedLoan = null;
  showAll();
}

function showLoans() {
  const table = document.getElementById("loansTable");
  if (!table) return;

  table.innerHTML = loans.map(loan => `
    <tr>
      <td>${loan.id}</td>
      <td>${loan.memberName}</td>
      <td>${loan.bookTitle}</td>
      <td>${loan.borrowDate}</td>
      <td>${loan.dueDate}</td>
      <td>${loan.returnDate || "Not returned yet"}</td>
      <td>${loan.fine || 0} EGP</td>
    </tr>
  `).join("");
}

function showReturnLoans() {
  const table = document.getElementById("returnLoansTable");
  if (!table) return;

  table.innerHTML = loans.map(loan => `
    <tr>
      <td>${loan.id}</td>
      <td>${loan.memberName}</td>
      <td>${loan.bookTitle}</td>
      <td>${loan.borrowDate}</td>
      <td>${loan.dueDate}</td>
      <td>${loan.returnDate || "Not returned yet"}</td>
      <td>${loan.fine || 0} EGP</td>
    </tr>
  `).join("");
}

function showOverdue() {
  const table = document.getElementById("overdueTable");
  const counter = document.getElementById("overdueCount");
  const today = getToday();

  loans.forEach(loan => {
    if (loan.status !== "Borrowed") return;

    const info = getLoanInfo(loan);
    loan.fine = info.fine;

    if (info.lateDays > 0) {
      const exists = notifications.some(
        notification => notification.loanId === loan.id
      );

      if (!exists) {
        notifications.push({
          id: getNextId(notifications),
          memberId: loan.memberId,
          loanId: loan.id,
          message: `Your book ${loan.bookTitle} is overdue. Current fine: ${loan.fine} EGP.`,
          date: today
        });
      }
    }
  });

  const overdueLoans = loans.filter(
    loan => loan.status === "Borrowed" && getLoanInfo(loan).lateDays > 0
  );

  if (counter) {
    counter.textContent = overdueLoans.length;
  }

  if (table) {
    table.innerHTML = overdueLoans.map(loan => `
      <tr>
        <td>${loan.memberName}</td>
        <td>${loan.bookTitle}</td>
        <td>${loan.dueDate}</td>
        <td>${getLoanInfo(loan).lateDays}</td>
        <td>${loan.fine} EGP</td>
      </tr>
    `).join("");
  }

  saveAll();
}

function showMembers() {
  const table = document.getElementById("membersTable");
  if (!table) return;

  table.innerHTML = members.map(member => `
    <tr>
      <td>${member.id}</td>
      <td>${member.name}</td>
      <td>${member.email}</td>
      <td>${member.active ? "Active" : "Inactive"}</td>
      <td>
        <button onclick="changeMember(${member.id})">
          ${member.active ? "Deactivate" : "Activate"}
        </button>
      </td>
    </tr>
  `).join("");
}

function changeMember(id) {
  const member = findMember(id);
  if (!member) return;

  member.active = !member.active;

  saveAll();
  showMembers();
}
function showNotifications() {
  const table = document.getElementById("notificationsTable");
  if (!table) return;

  table.innerHTML = notifications.map(notification => {
    const member = findMember(notification.memberId);

    return `
      <tr>
        <td>${member ? member.name : "Unknown"}</td>
        <td>${notification.message}</td>
      </tr>
    `;
  }).join("");
}

function showAll() {
  showBooks();
  showRequestOptions();
  showRequests();
  showLoans();
  showReturnLoans();
  showOverdue();
  showMembers();
  showNotifications();
}

document.addEventListener("DOMContentLoaded", showAll);