async function loadRooms() {
    const container = document.getElementById('roomContainer');
    container.innerHTML = '<p>Loading rooms...</p>';
    try {
        const token = getToken();
        let url = 'http://localhost:8082/room/list';

        const { response, data } = await apiRequest(url, 'GET', null, token);
        if (response && response.ok) {
            if (data.length === 0) {
                container.innerHTML = '<p>No rooms available. Create one!</p>';
                return;
            }
            let html = '<div class="room-grid">';
            data.forEach(room => {
                html += `
                    <div class="room-card">
                        <h3>${escapeHtml(room.game_type)} Room</h3>
                        <p>Players: ${room.current_players}/${room.max_players}</p>
                        <p>Status: ${escapeHtml(room.status)}</p>
                        <button class="btn-join" onclick="joinRoom('${room.id}')">Join</button>
                    </div>
                `;
            });
            html += '</div>';
            container.innerHTML = html;
        } else {
            container.innerHTML = '<p class="error">Failed to load rooms: ' + escapeHtml(data?.error || 'Unknown error') + '</p>';
        }
    } catch (e) {
        container.innerHTML = '<p class="error">Network error: ' + escapeHtml(e.message) + '</p>';
    }
}
async function createRoom() {
    const token = getToken();
    const gameType = document.getElementById("gameType").value;

    const msg = document.getElementById('createMessage');

    if (!gameType) {
        showMessage(msg, 'Please select a game and valid player count.', 'error');
        return;
    }

    try {
        const { response, data } = await apiRequest('http://localhost:8082/room/create', 'POST', {
        }, token);

        if (response && response.ok) {
            const roomId = data.room?.id;
            if (roomId) {
                window.location.href = '/game';
            } else {
                showMessage(msg, 'Room created but no ID returned.', 'error');
            }
        } else {
            showMessage(msg, data?.error || 'Failed to create room.', 'error');
        }
    } catch (err) {
        showMessage(msg, 'Network error: ' + err.message, 'error');
    }
}
async function joinRoom(roomId) {
    const token = getToken();
    const { response, data } = await apiRequest('http://localhost:8082/room/join', 'POST', {
        room_id: roomId
    }, token);
    if (response && response.ok) {
        window.location.href = '/game';
    } else {
        alert('Error: ' + (data?.error || 'Unknown error'));
    }
}
async function loadRoom() {
    let loc = window.location.pathname.split('/')[1]
    try {
        const token = getToken();
        const url = `http://localhost:8082/room/current`;
        const { response, data } = await apiRequest(url, 'GET', null, token);
        if (!response || !response.ok) {
            return;
        }
        console.log(loc)
        if (loc == "lobby") {
            window.location.href = "/game";
        }
    } catch (e) {
        container.innerHTML = `<p class="error">Network error: ${escapeHtml(e.message)}</p>`;
    }
}
document.addEventListener('DOMContentLoaded', function () {
    if (!isLoggedIn()) {
        window.location.href = '../';
        return;
    }
    loadRoom();
    loadRooms();
});