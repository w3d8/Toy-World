<?php
// Database settings. Defaults match a local XAMPP/WAMP setup;
// on a real server, set these as environment variables instead.
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASS', getenv('DB_PASS') ?: '');
define('DB_NAME', getenv('DB_NAME') ?: 'toyworld_db');

// Show detailed errors only while developing (APP_DEBUG=1).
$debug = getenv('APP_DEBUG') === '1';
error_reporting(E_ALL);
ini_set('display_errors', $debug ? '1' : '0');

try {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

    if ($conn->connect_error) {
        throw new Exception($conn->connect_error);
    }

    $conn->set_charset("utf8mb4");

} catch (Exception $e) {
    // Log the real reason, show visitors a generic message.
    error_log("Database connection error: " . $e->getMessage());
    die($debug ? "Database connection error: " . $e->getMessage()
               : "Sorry, the site is temporarily unavailable. Please try again later.");
}
