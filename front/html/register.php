<?php $pageTitle = 'Register'; ?>
<?php include 'header.php'; ?>

<div class="card">
    <h2>Create an Account</h2>
    <div id="registerForm">
        <input type="text" id="username" placeholder="Username (min 6 chars)" required>
        <input type="password" id="password" placeholder="Password (min 6 chars)" required>
        <input type="password" id="confirmPassword" placeholder="Confirm Password" required>
        <button onclick="register()">Register</button>
    </div>
    <div id="message"></div>
    <p style="text-align:center; margin-top:1rem;">Already have an account? <a href="../">Login</a></p>
</div>

<script>
    if (isLoggedIn()) {
        window.location.href = '/lobby';
    }
</script>

<?php include 'footer.php'; ?>