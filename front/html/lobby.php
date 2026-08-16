<?php $pageTitle = 'Lobby'; ?>
<?php include 'header.php'; ?>
<script src="../front/js/lobby.js"></script>

<div class="lobby-header">
    <h2>Available Rooms</h2>
    <div>
        <button onclick="loadRooms()">Refresh</button>
    </div>
</div>

<div class="card create-room-card">
    <h3>Create a New Room</h3>
    <div id="createRoomForm">
        <select id="gameType" required>
            <option value="">Select Game</option>
            <option value="card">Card (2 players)</option>
        </select>
        <button onclick="createRoom()">Create Room</button>
    </div>
    <div id="createMessage"></div>
</div>

<div id="roomContainer">
    <p>Loading rooms...</p>
</div>

<?php include 'footer.php'; ?>