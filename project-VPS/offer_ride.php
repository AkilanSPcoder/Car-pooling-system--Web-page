<?php
session_start();
if (!isset($_SESSION['user_type']) || $_SESSION['user_type'] !== 'driver') {
    header("Location: login.php");
    exit();
}
include("db.php");
$message = "";
$driver_email = $_SESSION['email'];
$driver_rides = [];

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $from = trim($_POST["from"]);
    $to = trim($_POST["to"]);
    $stops = trim($_POST["provide_stops"]);
    $seats = (int)$_POST["seats"];
    $date = $_POST["date"];

    $stmt = $conn->prepare("INSERT INTO rides (driver_email, rstart, rstop, rmid, rseats, rdate) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssis", $driver_email, $from, $to, $stops, $seats, $date);

    if ($stmt->execute()) {
        $message = "<p style='color: green;'>Ride posted successfully.</p>";
    } else {
        $message = "<p style='color: red;'>Error: " . htmlspecialchars($stmt->error) . "</p>";
    }
}

$ridesStmt = $conn->prepare("SELECT id, rstart, rstop, rmid, rseats, rdate, created_at FROM rides WHERE driver_email = ? ORDER BY created_at DESC");
$ridesStmt->bind_param("s", $driver_email);
$ridesStmt->execute();
$ridesResult = $ridesStmt->get_result();
while ($row = $ridesResult->fetch_assoc()) {
    $driver_rides[] = $row;
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Offer a Ride - SmartPool</title>
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap" rel="stylesheet">
  <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <link rel="stylesheet" href="style.css">
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    #map1 {
      height: 300px;
      width: 100%;
      margin-top: 20px;
      border-radius: 10px;
    }
  </style>
</head>
<body>

<header>
  <h1>SmartPool</h1>
  <nav>
    <a href="index.html">Home</a>
    <a href="my_rides.php">My Rides</a>
    <a href="logout.php">Logout</a>
  </nav>
</header>

<main>
  <div class="hero">
    <h2>Offer a Ride</h2>
    <p>Welcome, <strong>Driver</strong>! Use the form below to offer a ride.</p>

    <?php
    if ($message) {
        echo $message;
    }
    ?>

    <form id="provideRideForm" method="post" action="offer_ride.php">
      <label for="from">From:</label>
      <input type="text" id="from" name="from" placeholder="Enter start location" required>

      <label for="to">To:</label>
      <input type="text" id="to" name="to" placeholder="Enter destination" required>

      <label for="date">Date:</label>
      <input type="date" id="date" name="date" required>

      <label for="provide_stops">Provide Stops:</label>
      <input type="text" id="provide_stops" name="provide_stops">

      <label for="seats">Available Seats:</label>
      <input type="number" id="seats" name="seats" min="1" required>

      <button type="submit" name="b1">Post Ride</button>
    </form>

    <?php if (count($driver_rides) > 0): ?>
      <div class="hero" style="margin-top: 20px;">
        <h3>Your Posted Rides</h3>
        <?php foreach ($driver_rides as $ride): ?>
          <div style="border:1px solid #ccc;padding:12px;border-radius:12px;margin-bottom:12px;background:#fff;color:#000;">
            <p><strong>From:</strong> <?= htmlspecialchars($ride['rstart']) ?></p>
            <p><strong>To:</strong> <?= htmlspecialchars($ride['rstop']) ?></p>
            <p><strong>Stops:</strong> <?= htmlspecialchars($ride['rmid']) ?: 'None' ?></p>
            <p><strong>Seats:</strong> <?= (int)$ride['rseats'] ?></p>
            <p><strong>Date:</strong> <?= htmlspecialchars($ride['rdate']) ?></p>
            <p><small>Posted: <?= htmlspecialchars($ride['created_at']) ?></small></p>
          </div>
        <?php endforeach; ?>
      </div>
    <?php endif; ?>

    <br><br>
    <div class="hero">
      <div id="map1"></div>
    </div>
  </div>
</main>

<footer>
  &copy; 2025 SmartPool. All rights reserved.
</footer>

<script>
  var map1 = L.map('map1').setView([20.5937, 78.9629], 5); // Centered on India
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 7,
    attribution: '&copy; OpenStreetMap'
  }).addTo(map1);

  const indiaBounds = L.latLngBounds([6.5546079, 68.1113787], [35.6745457, 97.395561]);
  map1.setMaxBounds(indiaBounds);
  map1.on('drag', function () {
    map1.panInsideBounds(indiaBounds, { animate: false });
  });

  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async function geocode(place) {
    if (!place.trim()) throw new Error("Empty location input.");
    const url = `https://api.allorigins.win/raw?url=${encodeURIComponent(
      `https://nominatim.openstreetmap.org/search?format=json&q=${place}`
    )}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Unable to fetch location: " + place);
    }

    const data = await response.json();
    if (data && data.length > 0) {
      return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
    }
    throw new Error("Location not found: " + place);
  }

  document.getElementById("provideRideForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const depart = document.getElementById("from").value;
    const dest = document.getElementById("to").value;
    const stopsRaw = document.getElementById("provide_stops").value.trim();
    const stopList = stopsRaw ? stopsRaw.split(/\s+/) : [];

    try {
      const allPlaces = [depart, ...stopList, dest];
      const coordinates = [];

      for (const place of allPlaces) {
        await delay(1000); // Delay to avoid rate-limit
        const coords = await geocode(place);
        coordinates.push(coords);
      }

      if (window.routeLineProvide) map1.removeLayer(window.routeLineProvide);
      if (window.markers) window.markers.forEach(m => map1.removeLayer(m));

      window.markers = coordinates.map((coord, i) => {
        const label = i === 0 ? "Departure" : (i === coordinates.length - 1 ? "Destination" : `Stop ${i}`);
        return L.marker(coord).addTo(map1).bindPopup(`${label}: ${allPlaces[i]}`);
      });

      window.routeLineProvide = L.polyline(coordinates, { color: 'green', weight: 5 }).addTo(map1);
      map1.fitBounds(window.routeLineProvide.getBounds());

      setTimeout(() => document.getElementById("provideRideForm").submit(), 300);
    } catch (err) {
      alert("Map Error: " + err.message);
    }
  });
</script>

</body>
</html>
