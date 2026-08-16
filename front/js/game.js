let currentUser = getUserFromToken();
let pollInterval = null;
let selectcardcode = "";
let isLoadingRoom = false;

function selectcard(code) {
    selectcardcode = code;
    const allSelected = document.querySelectorAll('[data-code].selected');

    const clickedCard = document.querySelector(`[data-code="${code}"]`);
    if (!clickedCard) return;

    const isAlreadySelected = clickedCard.classList.contains('selected');

    allSelected.forEach(card => card.classList.remove('selected'));

    if (!isAlreadySelected) {
        clickedCard.classList.add('selected');
    }
}
/**
 * Renders hands from the players list.
 * @param {Array} players - viewResult.data.players
 * @param {string} selectedCardCode - the currently selected card's code (e.g., "U+1F0C9")
 * @returns {{ cardsplayer: string, enemyCards: string }}
 */
function renderPlayerAndEnemyHands(players, selectedCardCode) {
    let cardsplayer = '';
    let enemyCards = '';

    players.forEach(player => {
        const hand = player.hand;

        if (Array.isArray(hand)) {
            // ── This is the current player's hand ──
            cardsplayer = hand.map(code => {
                const hex = code.replace('U+', '');
                const classAttr = selectedCardCode === code ? ' class="selected"' : '';
                const symbol = String.fromCodePoint(parseInt(hex, 16));
                return `<div data-code="${code}" onclick="selectcard('${code}')"${classAttr}>${symbol}</div>`;
            }).join('');
        } else if (typeof hand === 'number') {
            // ── This is an enemy hand ──
            const count = hand || 0;
            const backCard = String.fromCodePoint(0x1F0A0); // 🂠
            enemyCards += backCard.repeat(count);
        }
        // (Ignore any other types)
    });

    return { cardsplayer, enemyCards };
}
async function playcard() {
    const selectedCard = document.querySelector('.selected');
    if (!selectedCard) {
        showMessage(document.getElementById('gameMessage'), 'Select a card first!', 'error');
        return;
    }
    const getselected = selectedCard.dataset.code;
    const token = getToken();
    const button = document.getElementById('playcard');
    if (button) button.disabled = true;

    try {
        const { response, data } = await apiRequest('http://localhost:8083/game/playcard', 'POST', { getselected }, token);
        if (response && response.ok) {
            showMessage(document.getElementById('gameMessage'), 'Card played!', 'success');
            selectcardcode = "";
            loadRoom();
        } else if (response && response.status !== 401) {
            showMessage(document.getElementById('gameMessage'), data?.error || 'Failed to play card.', 'error');
            if (button) button.disabled = false;
        }
    } catch (e) {
        showMessage(document.getElementById('gameMessage'), 'Network error: ' + e.message, 'error');
        if (button) button.disabled = false;
    }
}

async function loadRoom() {
    if (isLoadingRoom) return;
    isLoadingRoom = true;

    const container = document.getElementById('gameContainer');
    container.innerHTML = '<p>Loading room...</p>';

    try {
        const token = getToken();
        const url = `http://localhost:8082/room/current`;
        const { response, data } = await apiRequest(url, 'GET', null, token);

        if (!response) return;

        if (response.status === 401) return;
        if (!response.ok) {
            window.location.href = '/lobby';
            return;
        }
        await renderRoom(data);
    } catch (e) {
        container.innerHTML = `<p class="error">Network error: ${escapeHtml(e.message)}</p>`;
    } finally {
        isLoadingRoom = false;
    }
}

async function renderRoom(roomData) {
    const container = document.getElementById('gameContainer');
    const room = roomData.room;
    const players = roomData.players;

    let playersHtml = players.map(p => `
        <div id="players" class="player-item">
            <span>${escapeHtml(p.username)}</span>
            <span>${p.is_ready ? '✅ Ready' : '⏳ Not ready'}</span>
        </div>
    `).join('');
    if (room.status == 'starting') {

        try {
            const token = getToken();
            const turnUrl = `http://localhost:8083/game/getturn`;
            const view = `http://localhost:8083/game/view`;

            const [turnResult, viewResult] = await Promise.all([
                apiRequest(turnUrl, 'GET', null, token),
                apiRequest(view, 'GET', null, token)

            ]);
              playersHtml = viewResult.data.players.map(p => `
          <div id="players" class="player-item">
              <span>${escapeHtml(p.score)}</span>
              <span>${escapeHtml(p.username)}</span>
         </div>
         `).join('');
            const boardArray = viewResult.data.game.board;
            const cards = boardArray.map(code => {
                const hex = code.replace("U+", "");
                return String.fromCodePoint(parseInt(hex, 16));
            }).join('');
            if (!turnResult.response || !turnResult.response.ok || !viewResult.response || !viewResult.response.ok) {
                throw new Error('Could not load turn/hand data.');
            }

            const turnData = turnResult.data;
            const players = viewResult.data.players;
            const { cardsplayer, enemyCards } = renderPlayerAndEnemyHands(
            viewResult.data.players,
            selectcardcode
        );

            let turnbutton = '';
            if (turnData.turn) {
                turnbutton = `<div>
                    <button id="playcard" onclick="playcard()">Play card!</button>
                </div>`;
            }
            container.innerHTML = `
                <div class="room-details">
                    <h2>${escapeHtml(room.game_type)} Room</h2>
                    <p>Status: ${escapeHtml(room.status)}</p>
                    <p>Players: ${room.current_players}/${room.max_players}</p>
                    <div class="players-list">
                        <h3>Players</h3>
                        ${playersHtml}
                    </div>
                    <h2>${escapeHtml(viewResult.data.game.player_turnnname)}'s Turn!</h2>
                    ${turnbutton}
                    <div class="deck">
                    `+ String.fromCodePoint(0x1F0A0) + `
                         </div>
                         <h2>${escapeHtml(String(viewResult.data.game.deckcount))}</h2>
                </div>

                    <div class="gameboard">
                    <div class="enemy">
                        ${enemyCards}
                    </div>
                    <div class="board">
                        ${cards}
                    </div>
                    <div class="player">
                        ${cardsplayer}
                    </div>
                    </div>

                    <div id="gameMessage"></div>
            `;

        } catch (err) {
            container.innerHTML = `<p class="error">Failed to load game state: ${escapeHtml(err.message)}</p>`;
        }
    } else if (room.status === 'finished') {
        const winner = players.find(p => String(p.id) === String(room.winner));
        container.innerHTML = `
            <div class="room-details">
                <h2>${escapeHtml(room.game_type)} Room</h2>
                <p>Status: ${escapeHtml(room.status)}</p>
                <p>Players: ${room.current_players}/${room.max_players}</p>
                <div class="players-list">
                    <h3>Players</h3>
                    ${playersHtml}
                </div>
                 <h2>
                  Winner is ${escapeHtml(winner ? winner.username : 'unknown')}!!!
                </h2>
                 <div class="gameboard">
                <button id="leaveBtn" onclick="leaveRoom()" class="danger">Leave Room</button>
                    </div>
              
            </div>
        `;
        clearInterval(pollInterval);
        pollInterval = null;
    } else {
        container.innerHTML = `
            <div class="room-details">
                <h2>${escapeHtml(room.game_type)} Room</h2>
                <p>Status: ${escapeHtml(room.status)}</p>
                <p>Players: ${room.current_players}/${room.max_players}</p>
                <div class="players-list">
                    <h3>Players</h3>
                    ${playersHtml}
                </div>
                <div class="actions">
                    <button id="readyBtn" onclick="toggleReady()">Toggle Ready</button>
                    <button id="leaveBtn" onclick="leaveRoom()" class="danger">Leave Room</button>
                </div>
                <div id="gameMessage"></div>
            </div>
        `;
    }
}

async function toggleReady() {
    const token = getToken();
    const msg = document.getElementById('gameMessage');
    const button = document.getElementById('readyBtn');
    if (button) button.disabled = true;
    try {
        const { response, data } = await apiRequest('http://localhost:8082/room/ready', 'POST', {}, token);
        if (response && response.ok) {
            loadRoom();
        } else if (response && response.status !== 401) {
            showMessage(msg, data?.error || 'Failed to toggle ready.', 'error');
        }
    } catch (e) {
        showMessage(msg, 'Network error: ' + e.message, 'error');
    } finally {
        if (button) button.disabled = false;
    }
}

async function leaveRoom() {
    if (!confirm('Are you sure you want to leave this room?')) return;
    const token = getToken();
    try {
        const { response, data } = await apiRequest('http://localhost:8082/room/leave', 'POST', {}, token);
        if (response && response.ok) {
            window.location.href = '/lobby';
        } else if (response && response.status !== 401) {
            alert('Error leaving room: ' + (data?.error || 'Unknown error'));
        }
    } catch (e) {
        alert('Network error: ' + e.message);
    }
}

function startPolling() {
    if (pollInterval) clearInterval(pollInterval);
    pollInterval = setInterval(() => {
        loadRoom();
    }, 5000);
}

document.addEventListener('DOMContentLoaded', function () {
    if (redirectIfNotLoggedIn()) return;
    loadRoom();
    startPolling();
});