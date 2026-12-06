
function getUsers() {
    const data = getLibraryData();
    return data.members;
}

function saveUsers(users) {
    const data = getLibraryData();
    data.members = users;
    saveLibraryData(data);
}

function signup(name, email, password) {
    const users = getUsers();

    const existingUser = users.find(
        user => user.email.toLowerCase() === email.toLowerCase()
    );

    if (existingUser) {
        return "Email already exists.";
    }

    const newUser = {
        id: getNextId(users),
        name: name,
        email: email,
        password: password,
        active: true,
        role: "member"
    };

    users.push(newUser);
    saveUsers(users);

    return "success";
}

function login(email, password) {
    const users = getUsers();

    const user = users.find(
        user =>
            user.email.toLowerCase() === email.toLowerCase() &&
            user.password === password &&
            user.active
    );

    if (!user) {
        return false;
    }

    const role = user.role || "member";

    localStorage.setItem("loggedInMember", user.id);
    localStorage.setItem("loggedInRole", role);

    return true;
}

function logout() {
    localStorage.removeItem("loggedInMember");
    localStorage.removeItem("loggedInRole");
    window.location.href = "login.html";
}

function getCurrentUser() {
    const memberId = localStorage.getItem("loggedInMember");

    return getUsers().find(
        user => String(user.id) === String(memberId) && user.active
    );
}

function checkLogin() {
    const user = getCurrentUser();

    if (!user) {
        logout();
        return;
    }

    if ((user.role || "member") !== "member") {
        window.location.href = "dashboard.html";
    }
}

function checkAdmin() {
    const user = getCurrentUser();

    if (!user) {
        window.location.href = "login.html";
        return;
    }

    if (user.role !== "admin") {
        window.location.href = "member-dashboard.html";
    }
}
