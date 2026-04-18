<?php
session_start();
include("db.php");

if (!isset($_SESSION['user_type']) || $_SESSION['user_type'] !== 'driver') {
    header("Location: login.php");
    exit();
}

$driver_email = $_SESSION['email'];
$driver_rides = [];

$stmt = $conn->prepare("SELECT r.id, r.rstart, r.rstop, r.rmid, r.rseats, r.rdate, r.created_at, COUNT(b.id) AS requests FROM rides r LEFT JOIN bookings b ON r.id = b.ride_id WHERE r.driver_email = ? GROUP BY r.id ORDER BY r.created_at DESC");
$stmt->bind_param("s", $driver_email);
$stmt->execute();
$result = $stmt->get_result();
while ($row = $result->fetch_assoc()) {
    $driver_rides[] = $row;
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Rides - SmartPool</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
<header>
  <h1>SmartPool</h1>
  <nav>
    <a href="offer_ride.php">Offer Ride</a>
    <a href="driver_requests.php">Manage Requests</a>
    <a href="logout.php">Logout</a>
  </nav>
</header>
<main>
  <div class="hero">
    <h2>My Posted Rides</h2>
    <?php if (count($driver_rides) === 0): ?>
      <p>You have not posted any rides yet. Post a new ride to get started.</p>
    <?php else: ?>
      <?php foreach ($driver_rides as $ride): ?>
        <div class="ride-box">
          <p><strong>From:</strong> <?= htmlspecialchars($ride['rstart']) ?></p>
          <p><strong>To:</strong> <?= htmlspecialchars($ride['rstop']) ?></p>
          <p><strong>Stops:</strong> <?= htmlspecialchars($ride['rmid']) ?: 'None' ?></p>
          <p><strong>Seats:</strong> <?= (int)$ride['rseats'] ?></p>
          <p><strong>Date:</strong> <?= htmlspecialchars($ride['rdate']) ?></p>
          <p><strong>Requests:</strong> <?= (int)$ride['requests'] ?></p>
          <p><small>Posted at <?= htmlspecialchars($ride['created_at']) ?></small></p>
        </div>
      <?php endforeach; ?>
    <?php endif; ?>
  </div>
</main>
<footer>&copy; 2025 SmartPool. All rights reserved.</footer>
</body>
</html>
