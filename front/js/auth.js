function getToken() {
    return localStorage.getItem('token');
}

function setToken(token) {
    localStorage.setItem('token', token);
}

function clearToken() {
    localStorage.removeItem('token');
}

function isLoggedIn() {
    return !!getToken();
}

function getUserFromToken() {
    const token = getToken();
    if (!token) return null;
    try {
        const payload = token.split('.')[1];
        const decoded = JSON.parse(atob(payload));
        return decoded;
    } catch (e) {
        return null;
    }
}

function updateHeader() {
    const userInfo = document.getElementById('userInfo');
    const navLinks = document.getElementById('navLinks');
    const token = getToken();
    if (token) {
        const user = getUserFromToken();
        if (user && user.username) {
            userInfo.textContent = user.username; // safe
        } else {
            fetchMe();
        }
        navLinks.innerHTML = `<a href="/lobby">Lobby</a>`;
    } else {
        userInfo.textContent = '';
        navLinks.innerHTML = `<a href="../">Login</a><a href="/register">Register</a>`;
    }
}

async function fetchMe() {
    try {
        const token = getToken();
        const { response, data } = await apiRequest('http://localhost:8080/user/me', 'POST', null, token);
        if (response && response.ok) {
            const userInfo = document.getElementById('userInfo');
            userInfo.textContent = data.username;
        } else {
            clearToken();
            window.location.href = '../';
        }
    } catch (e) {
        console.error('Error fetching user info', e);
    }
}

function logout() {
    clearToken();
    window.location.href = '../';
}

function showlogout() {
    const logoutBtn = document.getElementById('logout');
    logoutBtn.style.display = logoutBtn.style.display === "none" ? "flex" : "none";
}

async function register() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const confirm = document.getElementById('confirmPassword').value;
    const msg = document.getElementById('message');

    if (password !== confirm) {
        showMessage(msg, 'Passwords do not match.', 'error');
        return;
    }

    try {
        const { response, data } = await apiRequest('http://localhost:8080/user/register', 'POST', { username, password });
        const type = (response && response.ok) ? 'success' : 'error';
        showMessage(msg, data?.message || data?.error || 'Registration attempt completed.', type);
        if (response && response.ok) {
            setTimeout(() => window.location.href = '../', 2000);
        }
    } catch (err) {
        showMessage(msg, 'Network error: ' + err.message, 'error');
    }
}

async function login() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const msg = document.getElementById('message');

    try {
        const { response, data } = await apiRequest('http://localhost:8080/user/login', 'POST', { username, password });
        if (response && response.ok) {
            setToken(data.token);
            showMessage(msg, 'Login successful! Redirecting...', 'success');
            setTimeout(() => window.location.href = '/lobby', 1000);
        } else {
            showMessage(msg, data?.error || 'Login failed.', 'error');
        }
    } catch (err) {
        showMessage(msg, 'Network error: ' + err.message, 'error');
    }
}

function redirectIfLoggedIn() {
    if (isLoggedIn()) {
        window.location.href = '/lobby';
    }
}

function redirectIfNotLoggedIn() {
    if (!isLoggedIn()) {
        window.location.href = '../';
    }
}

document.addEventListener('DOMContentLoaded', updateHeader);
