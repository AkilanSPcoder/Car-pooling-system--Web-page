<?php
session_start();
include("db.php");

if (!isset($_SESSION['user_type']) || $_SESSION['user_type'] !== 'admin') {
    header("Location: login.php");
    exit();
}

$bookings = [];
$messages = [];

$stmt = $conn->prepare("SELECT b.id AS booking_id, b.booked_at, b.status, b.passenger_name, b.passenger_email, r.rstart, r.rstop, r.rdate, u.uname AS driver_name FROM bookings b JOIN rides r ON b.ride_id = r.id JOIN users u ON r.driver_email = u.mailid ORDER BY b.booked_at DESC");
$stmt->execute();
$result = $stmt->get_result();
while ($row = $result->fetch_assoc()) {
    $bookings[] = $row;
}

$stmt = $conn->prepare("SELECT id, name, email, message, created_at FROM contact_messages ORDER BY created_at DESC");
$stmt->execute();
$result = $stmt->get_result();
while ($row = $result->fetch_assoc()) {
    $messages[] = $row;
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admin Dashboard - SmartPool</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
<header>
  <h1>SmartPool Admin</h1>
  <nav>
    <a href="logout.php">Logout</a>
  </nav>
</header>
<main>
  <div class="hero">
    <h2>Booking Requests</h2>
    <?php if (count($bookings) === 0): ?>
      <p>No bookings available.</p>
    <?php else: ?>
      <?php foreach ($bookings as $booking): ?>
        <div class="ride-box">
          <p><strong>Passenger:</strong> <?= htmlspecialchars($booking['passenger_name']) ?> (<?= htmlspecialchars($booking['passenger_email']) ?>)</p>
          <p><strong>Driver:</strong> <?= htmlspecialchars($booking['driver_name']) ?></p>
          <p><strong>Ride:</strong> <?= htmlspecialchars($booking['rstart']) ?> → <?= htmlspecialchars($booking['rstop']) ?></p>
          <p><strong>Date:</strong> <?= htmlspecialchars($booking['rdate']) ?></p>
          <p><strong>Status:</strong> <?= htmlspecialchars($booking['status']) ?></p>
          <form method="post" action="booking_action.php" style="display:inline-block; margin-right:10px;">
            <input type="hidden" name="booking_id" value="<?= (int)$booking['booking_id'] ?>">
            <input type="hidden" name="action" value="confirm">
            <button type="submit" <?= $booking['status'] !== 'requested' ? 'disabled' : '' ?>>Confirm</button>
          </form>
          <form method="post" action="booking_action.php" style="display:inline-block;">
            <input type="hidden" name="booking_id" value="<?= (int)$booking['booking_id'] ?>">
            <input type="hidden" name="action" value="cancel">
            <button type="submit" <?= $booking['status'] === 'cancelled' ? 'disabled' : '' ?>>Cancel</button>
          </form>
        </div>
      <?php endforeach; ?>
    <?php endif; ?>
  </div>

  <div class="hero" style="margin-top:24px;">
    <h2>Contact Messages</h2>
    <?php if (count($messages) === 0): ?>
      <p>No contact messages yet.</p>
    <?php else: ?>
      <?php foreach ($messages as $message): ?>
        <div class="ride-box">
          <p><strong>Name:</strong> <?= htmlspecialchars($message['name']) ?></p>
          <p><strong>Email:</strong> <?= htmlspecialchars($message['email']) ?></p>
          <p><strong>Message:</strong> <?= nl2br(htmlspecialchars($message['message'])) ?></p>
          <p><small>Received at <?= htmlspecialchars($message['created_at']) ?></small></p>
        </div>
      <?php endforeach; ?>
    <?php endif; ?>
  </div>
</main>
<footer>&copy; 2025 SmartPool. All rights reserved.</footer>
</body>
</html>
