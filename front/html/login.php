<?php $pageTitle = 'Login'; ?>
<?php include 'header.php'; ?>

<div class="card">
    <h2>Sign In</h2>
    <div id="loginForm">
        <input type="text" id="username" placeholder="Username" required>
        <input type="password" id="password" placeholder="Password" required>
        <button onclick="login()">Login</button>
    </div>
    <div id="message"></div>
    <p style="text-align:center; margin-top:1rem;">Don't have an account? <a href="/register">Register</a></p>
</div>

<script>
    if (isLoggedIn()) {
        window.location.href = '/lobby';
    }
</script>

<?php include 'footer.php'; ?>