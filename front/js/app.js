function escapeHtml(unsafe) {
    if (unsafe == null) return '';
    return String(unsafe)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

async function apiRequest(endpoint, method = 'POST', body = null, token = null) {
    const headers = {
        'Content-Type': 'application/json'
    };
    if (token) {
        headers['Authorization'] = 'Bearer ' + token;
    }
    const options = {
        method,
        headers
    };
    if (body) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(endpoint, options);

    let data = null;
    try {
        data = await response.json();
    } catch (e) {
       
    }

    if (response.status === 401 && token) {
        logout();
        return { response, data };
    }

    return { response, data };
}

function showMessage(element, text, type = 'error') {
    element.className = 'message ' + type;
    element.textContent = text;
}