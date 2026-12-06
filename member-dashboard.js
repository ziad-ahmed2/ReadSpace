
const DAILY_FINE = 5;

const libraryData = getLibraryData();

const currentMemberId = Number(
  localStorage.getItem("loggedInMember")
);

const member = libraryData.members.find(
  m => m.id === currentMemberId
);

const books = libraryData.books;

const myLoans = libraryData.loans.filter(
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

function getLoanInfo(loan) {
  const today = formatDate(new Date());
  const endDate = loan.returnDate || today;
  const lateDays = Math.max(0, daysBetween(loan.dueDate, endDate));
  const fine = lateDays * DAILY_FINE;

  let status = "Active";

  if (loan.status === "Returned" || loan.returnDate) {
    status = "Returned";
  } else if (lateDays > 0) {
    status = "Overdue";
  }

  return { status, lateDays, fine };
}

const currentLoans = myLoans.filter(
  loan => loan.status === "Borrowed" && !loan.returnDate
);

const returnedLoans = myLoans.filter(
  loan => loan.status === "Returned" || loan.returnDate
);

const overdueLoans = currentLoans.filter(
  loan => getLoanInfo(loan).status === "Overdue"
);

function showMemberInfo() {
  if (!member) {
    document.getElementById("welcomeText").textContent = "Member not found";
    return;
  }

  document.getElementById("welcomeText").textContent =
    "Welcome, " + member.name;

  document.getElementById("memberName").textContent = member.name;
  document.getElementById("memberId").textContent = member.id;
  document.getElementById("memberEmail").textContent = member.email;
}

function showStatistics() {
  let totalFines = 0;

  overdueLoans.forEach(loan => {
    totalFines += getLoanInfo(loan).fine;
  });

  document.getElementById("totalCount").textContent = myLoans.length;
  document.getElementById("currentCount").textContent = currentLoans.length;
  document.getElementById("returnedCount").textContent = returnedLoans.length;
  document.getElementById("overdueCount").textContent = overdueLoans.length;
  document.getElementById("totalFines").textContent = totalFines + " EGP";
}

function showWarnings() {
  const box = document.getElementById("warningList");

  if (overdueLoans.length === 0) {
    box.innerHTML = '<p class="no-warning">You have no overdue books.</p>';
    return;
  }

  let html = "";

  overdueLoans.forEach(loan => {
    const info = getLoanInfo(loan);
    const book = findBook(loan.bookId);
    const bookTitle = book ? book.title : loan.bookTitle;

    html +=
      '<div class="warning">"' + bookTitle + '" is ' +
      info.lateDays + " day(s) overdue (due " + loan.dueDate + "). " +
      "Estimated fine: " + info.fine + " EGP</div>";
  });

  box.innerHTML = html;
}

function showPreview() {
  const body = document.getElementById("previewBody");

  if (currentLoans.length === 0) {
    body.innerHTML =
      '<tr><td colspan="3" class="empty">You have no borrowed books right now.</td></tr>';
    return;
  }

  const sorted = currentLoans.slice().sort(
    (a, b) => toDate(a.dueDate) - toDate(b.dueDate)
  );

  const preview = sorted.slice(0, 3);

  let html = "";

  preview.forEach(loan => {
    const info = getLoanInfo(loan);
    const book = findBook(loan.bookId);
    const bookTitle = book ? book.title : loan.bookTitle;
    const rowClass = info.status === "Overdue" ? "overdue-row" : "";

    html +=
      '<tr class="' + rowClass + '">' +
        "<td>" + bookTitle + "</td>" +
        "<td>" + loan.dueDate + "</td>" +
        '<td><span class="badge ' + info.status.toLowerCase() + '">' +
        info.status + "</span></td>" +
      "</tr>";
  });

  body.innerHTML = html;
}

function showDashboard() {
  if (!member) return;

  showMemberInfo();
  showStatistics();
  showWarnings();
  showPreview();

  if (window.lucide) {
    lucide.createIcons();
  }
}

document.addEventListener("DOMContentLoaded", showDashboard);
