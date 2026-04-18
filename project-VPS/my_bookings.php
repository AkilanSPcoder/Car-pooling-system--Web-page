<?php
session_start();
include("db.php");

if (!isset($_SESSION['user_type']) || $_SESSION['user_type'] !== 'passenger') {
    header("Location: login.php");
    exit();
}

$passenger_email = $_SESSION['email'];
$bookings = [];

$stmt = $conn->prepare("SELECT b.booked_at, b.status, b.id AS booking_id, r.rstart, r.rstop, r.rdate, r.rmid, u.uname AS driver_name FROM bookings b JOIN rides r ON b.ride_id = r.id JOIN users u ON r.driver_email = u.mailid WHERE b.passenger_email = ? ORDER BY b.booked_at DESC");
$stmt->bind_param("s", $passenger_email);
$stmt->execute();
$result = $stmt->get_result();
while ($row = $result->fetch_assoc()) {
    $bookings[] = $row;
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Bookings - SmartPool</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
<header>
  <h1>SmartPool</h1>
  <nav>
    <a href="search_ride.php">Search Ride</a>
    <a href="logout.php">Logout</a>
  </nav>
</header>
<main>
  <div class="hero">
    <h2>My Bookings</h2>
    <?php if (isset($_GET['success'])): ?>
      <p style="color: green;">Ride request submitted successfully.</p>
    <?php endif; ?>

    <?php if (count($bookings) === 0): ?>
      <p>No bookings yet. Search for a ride to request one.</p>
    <?php else: ?>
      <?php foreach ($bookings as $booking): ?>
        <div class="ride-box">
          <p><strong>From:</strong> <?= htmlspecialchars($booking['rstart']) ?></p>
          <p><strong>To:</strong> <?= htmlspecialchars($booking['rstop']) ?></p>
          <p><strong>Date:</strong> <?= htmlspecialchars($booking['rdate']) ?></p>
          <p><strong>Driver:</strong> <?= htmlspecialchars($booking['driver_name']) ?></p>
          <p><strong>Status:</strong> <?= htmlspecialchars($booking['status']) ?></p>
          <p><small>Requested at <?= htmlspecialchars($booking['booked_at']) ?></small></p>
          <?php if ($booking['status'] !== 'cancelled'): ?>
            <form method="post" action="booking_action.php">
              <input type="hidden" name="booking_id" value="<?= (int)$booking['booking_id'] ?>">
              <input type="hidden" name="action" value="cancel">
              <button type="submit">Cancel Booking</button>
            </form>
          <?php endif; ?>
        </div>
      <?php endforeach; ?>
    <?php endif; ?>
  </div>
</main>
<footer>&copy; 2025 SmartPool. All rights reserved.</footer>
</body>
</html>
