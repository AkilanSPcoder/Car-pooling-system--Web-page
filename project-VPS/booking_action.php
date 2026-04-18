<?php
session_start();
include("db.php");

if (!isset($_SESSION['user_type'])) {
    header("Location: login.php");
    exit();
}

$booking_id = intval($_POST['booking_id'] ?? 0);
$action = $_POST['action'] ?? '';

if ($booking_id <= 0 || !in_array($action, ['confirm', 'cancel'], true)) {
    header("Location: " . ($_SERVER['HTTP_REFERER'] ?? 'index.html'));
    exit();
}

$role = $_SESSION['user_type'];
$email = $_SESSION['email'];

if ($role === 'passenger') {
    $stmt = $conn->prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ? AND passenger_email = ? AND status != 'cancelled'");
    $stmt->bind_param("is", $booking_id, $email);
    $stmt->execute();
} elseif ($role === 'driver') {
    if ($action === 'confirm') {
        $stmt = $conn->prepare("UPDATE bookings b JOIN rides r ON b.ride_id = r.id SET b.status = 'confirmed' WHERE b.id = ? AND r.driver_email = ? AND b.status = 'requested'");
        $stmt->bind_param("is", $booking_id, $email);
        $stmt->execute();
    } else {
        $stmt = $conn->prepare("UPDATE bookings b JOIN rides r ON b.ride_id = r.id SET b.status = 'cancelled' WHERE b.id = ? AND r.driver_email = ? AND b.status != 'cancelled'");
        $stmt->bind_param("is", $booking_id, $email);
        $stmt->execute();
    }
} elseif ($role === 'admin') {
    if ($action === 'confirm') {
        $stmt = $conn->prepare("UPDATE bookings SET status = 'confirmed' WHERE id = ? AND status = 'requested'");
    } else {
        $stmt = $conn->prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ? AND status != 'cancelled'");
    }
    $stmt->bind_param("i", $booking_id);
    $stmt->execute();
}

$redirect = 'index.html';
if ($role === 'passenger') {
    $redirect = 'my_bookings.php';
} elseif ($role === 'driver') {
    $redirect = 'driver_requests.php';
} elseif ($role === 'admin') {
    $redirect = 'admin_dashboard.php';
}

header("Location: $redirect");
exit();
