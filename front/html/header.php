<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo $pageTitle ?? 'Game Rooms'; ?></title>
    <link rel="stylesheet" href="../front/css/base.css">
    <script src="../front/js/app.js"></script>
    <script src="../front/js/auth.js"></script>
</head>

<body>
    <header id="header">
        <h1>🎮 Game Rooms</h1>
        <nav>
            <div id="navLinks">
                <a href="../">Login</a>
                <a href="/register">Register</a>
            </div>
            <span id="userInfo" onclick="showlogout()"></span>
            <button id="logout" class="logout-btn" onclick="logout()">Logout</button>
        </nav>
    </header>
    <main>