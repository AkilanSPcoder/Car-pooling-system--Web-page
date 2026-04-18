<?php
session_start();
include("db.php");

if (!isset($_SESSION['user_type']) || $_SESSION['user_type'] !== 'driver') {
    header("Location: login.php");
    exit();
}

$driver_email = $_SESSION['email'];
$requests = [];
$stmt = $conn->prepare("SELECT b.id AS booking_id, b.booked_at, b.status, b.passenger_name, b.passenger_email, r.id AS ride_id, r.rstart, r.rstop, r.rdate, r.rmid FROM bookings b JOIN rides r ON b.ride_id = r.id WHERE r.driver_email = ? ORDER BY b.booked_at DESC");
$stmt->bind_param("s", $driver_email);
$stmt->execute();
$result = $stmt->get_result();
while ($row = $result->fetch_assoc()) {
    $requests[] = $row;
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Manage Requests - SmartPool</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
<header>
  <h1>SmartPool</h1>
  <nav>
    <a href="offer_ride.php">Offer Ride</a>
    <a href="my_rides.php">My Rides</a>
    <a href="logout.php">Logout</a>
  </nav>
</header>
<main>
  <div class="hero">
    <h2>Driver Requests</h2>
    <?php if (count($requests) === 0): ?>
      <p>No requests yet for your rides.</p>
    <?php else: ?>
      <?php foreach ($requests as $request): ?>
        <div class="ride-box">
          <p><strong>Passenger:</strong> <?= htmlspecialchars($request['passenger_name']) ?> (<?= htmlspecialchars($request['passenger_email']) ?>)</p>
          <p><strong>Ride:</strong> <?= htmlspecialchars($request['rstart']) ?> → <?= htmlspecialchars($request['rstop']) ?></p>
          <p><strong>Date:</strong> <?= htmlspecialchars($request['rdate']) ?></p>
          <p><strong>Stops:</strong> <?= htmlspecialchars($request['rmid']) ?: 'None' ?></p>
          <p><strong>Status:</strong> <?= htmlspecialchars($request['status']) ?></p>
          <p><small>Requested at <?= htmlspecialchars($request['booked_at']) ?></small></p>
          <form method="post" action="booking_action.php" style="display:inline-block; margin-right: 10px;">
            <input type="hidden" name="booking_id" value="<?= (int)$request['booking_id'] ?>">
            <input type="hidden" name="action" value="confirm">
            <button type="submit" <?= $request['status'] !== 'requested' ? 'disabled' : '' ?>>Confirm</button>
          </form>
          <form method="post" action="booking_action.php" style="display:inline-block;">
            <input type="hidden" name="booking_id" value="<?= (int)$request['booking_id'] ?>">
            <input type="hidden" name="action" value="cancel">
            <button type="submit" <?= $request['status'] === 'cancelled' ? 'disabled' : '' ?>>Cancel</button>
          </form>
        </div>
      <?php endforeach; ?>
    <?php endif; ?>
  </div>
</main>
<footer>&copy; 2025 SmartPool. All rights reserved.</footer>
</body>
</html>
