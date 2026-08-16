<?php
$requestUri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$requestUri = trim($requestUri, '/');
$segments = $requestUri ? explode('/', $requestUri) : [];
$resource = $segments[0] ?? '';

switch ($resource) {
    case "":
        require_once "front/html/login.php";
        break;
    case "register":
        require_once "front/html/register.php";
        break;
    case "lobby":
        require_once "front/html/lobby.php";
        break;
    case "game":
        require_once "front/html/game.php";
        break;
    default:
        http_response_code(404);
        echo json_encode(['error' => 'Resource not found']);
        break;
}
