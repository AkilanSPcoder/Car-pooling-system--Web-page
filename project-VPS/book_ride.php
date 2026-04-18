<?php
session_start();
include("db.php");

if (!isset($_SESSION['user_type']) || $_SESSION['user_type'] !== 'passenger') {
    header("Location: login.php");
    exit();
}

$message = "";

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $ride_id = intval($_POST['ride_id'] ?? 0);
    $passenger_email = $_SESSION['email'];
    $passenger_name = $_SESSION['username'] ?? '';

    if ($ride_id <= 0) {
        $message = "Invalid ride selected.";
    } else {
        $stmt = $conn->prepare("SELECT id FROM rides WHERE id = ?");
        $stmt->bind_param("i", $ride_id);
        $stmt->execute();
        $stmt->store_result();

        if ($stmt->num_rows === 0) {
            $message = "Ride not found.";
        } else {
            $stmt->close();
            $stmt = $conn->prepare("SELECT id FROM bookings WHERE ride_id = ? AND passenger_email = ?");
            $stmt->bind_param("is", $ride_id, $passenger_email);
            $stmt->execute();
            $stmt->store_result();

            if ($stmt->num_rows > 0) {
                $message = "You have already requested this ride.";
            } else {
                $stmt->close();
                $stmt = $conn->prepare("INSERT INTO bookings (ride_id, passenger_email, passenger_name) VALUES (?, ?, ?)");
                $stmt->bind_param("iss", $ride_id, $passenger_email, $passenger_name);

                if ($stmt->execute()) {
                    header("Location: my_bookings.php?success=1");
                    exit();
                }
                $message = "Unable to book the ride. Please try again.";
            }
        }
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Book Ride - SmartPool</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
<header>
  <h1>SmartPool</h1>
  <nav>
    <a href="search_ride.php">Back to Search</a>
    <a href="my_bookings.php">My Bookings</a>
    <a href="logout.php">Logout</a>
  </nav>
</header>
<main>
  <div class="hero">
    <h2>Ride Request</h2>
    <p><?= htmlspecialchars($message ?: 'Your ride request is being processed.') ?></p>
    <a href="search_ride.php">Back to Ride Search</a>
  </div>
</main>
<footer>&copy; 2025 SmartPool. All rights reserved.</footer>
</body>
</html>
