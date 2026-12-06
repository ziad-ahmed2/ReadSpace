
const DAILY_FINE = 5;

const libraryData = getLibraryData();

const currentMemberId = Number(
  localStorage.getItem("loggedInMember")
);

const books = libraryData.books;

const loans = libraryData.loans.filter(
  loan => loan.memberId === currentMemberId
);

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
  return Math.floor(
    (toDate(end) - toDate(start)) / (1000 * 60 * 60 * 24)
  );
}

function findBook(bookId) {
  return books.find(book => book.id === bookId);
}

function getAvailableCopies(book) {
  const activeLoans = libraryData.loans.filter(
    loan => loan.bookId === book.id &&
    loan.status === "Borrowed" &&
    !loan.returnDate
  );

  return Math.max(0, book.totalCopies - activeLoans.length);
}

function getLoanInfo(loan) {
  const today = formatDate(new Date());
  const endDate = loan.returnDate || today;

  const lateDays = Math.max(
    0,
    daysBetween(loan.dueDate, endDate)
  );

  const fine = lateDays * DAILY_FINE;

  let status = "Active";

  if (loan.status === "Returned" || loan.returnDate) {
    status = "Returned";
  } else if (lateDays > 0) {
    status = "Overdue";
  }

  return { status, lateDays, fine };
}

function createRow(loan) {
  const book = findBook(loan.bookId);
  const info = getLoanInfo(loan);

  const bookTitle = book ? book.title : loan.bookTitle;
  const totalCopies = book ? book.totalCopies : 0;
  const copies = book ? getAvailableCopies(book) : 0;

  const availability = book
    ? copies > 0
      ? `Available (${copies} of ${totalCopies})`
      : `Not available (0 of ${totalCopies})`
    : "Book not found";

  const returnDateText = loan.returnDate || "Not returned yet";

  let fineText = info.fine + " EGP";

  if (info.fine > 0) {
    fineText = '<span class="fine-red">' + info.fine + " EGP</span>";
  }

  if (!loan.returnDate && info.fine > 0) {
    fineText += '<br><span class="small-text">Estimated fine</span>';
  }

  const rowClass = info.status === "Overdue" ? "overdue-row" : "";

  return (
    '<tr class="' + rowClass + '">' +
      "<td>" + bookTitle + "</td>" +
      "<td>" + loan.borrowDate + "</td>" +
      "<td>" + loan.dueDate + "</td>" +
      "<td>" + returnDateText + "</td>" +
      '<td><span class="badge ' + info.status.toLowerCase() + '">' + info.status + "</span></td>" +
      "<td>" + info.lateDays + "</td>" +
      "<td>" + fineText + "</td>" +
      "<td>" + availability + "</td>" +
    "</tr>"
  );
}

function showLoans(list, tableBodyId, emptyMessage) {
  const body = document.getElementById(tableBodyId);

  if (!body) return;

  if (list.length === 0) {
    body.innerHTML =
      '<tr><td colspan="8" class="empty">' + emptyMessage + "</td></tr>";
    return;
  }

  let html = "";

  list.forEach(loan => {
    html += createRow(loan);
  });

  body.innerHTML = html;
}

function showBorrowHistory() {
  const currentLoans = loans.filter(
    loan => loan.status === "Borrowed" && !loan.returnDate
  );

  const returnedLoans = loans.filter(
    loan => loan.status === "Returned" || loan.returnDate
  );

  showLoans(
    currentLoans,
    "currentBody",
    "You have no borrowed books right now."
  );

  showLoans(
    returnedLoans,
    "returnedBody",
    "No returned books yet."
  );

  if (window.lucide) {
    lucide.createIcons();
  }
}

document.addEventListener("DOMContentLoaded", showBorrowHistory);
