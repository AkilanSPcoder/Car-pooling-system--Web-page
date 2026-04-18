<?php
session_start();
if (!isset($_SESSION['user_type']) || $_SESSION['user_type'] !== 'passenger') {
    header("Location: login.php");
    exit();
}

include("db.php");

if ($_SERVER["REQUEST_METHOD"] === "POST" && isset($_POST['from']) && isset($_POST['to'])) {
    $from = trim($_POST["from"]);
    $to = trim($_POST["to"]);

    $stmt = $conn->prepare("SELECT * FROM rides WHERE rstart = ? AND rstop = ? ORDER BY rdate DESC");
    $stmt->bind_param("ss", $from, $to);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result && $result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            echo "<div class='ride-box'>";
            echo "<p><strong>From:</strong> " . htmlspecialchars($row['rstart']) . "</p>";
            echo "<p><strong>To:</strong> " . htmlspecialchars($row['rstop']) . "</p>";
            echo "<p><strong>Seats:</strong> " . (int)$row['rseats'] . "</p>";
            echo "<p><strong>Date:</strong> " . htmlspecialchars($row['rdate']) . "</p>";
            echo "<form method='post' action='book_ride.php'>";
            echo "<input type='hidden' name='ride_id' value='" . (int)$row['id'] . "'>";
            echo "<button type='submit'>Request Ride</button>";
            echo "</form>";
            echo "</div>";
        }
    } else {
        echo "<p>No rides found for this route.</p>";
    }

    $stmt->close();
    $conn->close();
    exit();
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Search Ride - SmartPool</title>
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    #map {
      height: 300px;
      width: 100%;
      margin-top: 20px;
      border-radius: 10px;
    }
    .ride-box {
      border: 1px solid #ccc;
      border-radius: 10px;
      padding: 10px;
      margin-top: 10px;
      background: #f9f9f9;
    }
  </style>
</head>
<body>

<header>
  <h1>SmartPool</h1>
  <nav>
    <a href="index.html">Home</a>
    <a href="my_bookings.php">My Bookings</a>
    <a href="logout.php">Logout</a>
  </nav>
</header>

<main>
  <div class="hero">
    <h2>Search for a Ride</h2>
    <p>Welcome, <strong>Passenger</strong>! Enter your travel details to find available rides.</p>

    <form id="searchRideForm">
      <label for="from">From:</label>
      <input type="text" id="from" name="from" placeholder="from" required>

      <label for="to">To:</label>
      <input type="text" id="to" name="to" placeholder="to" required>

      <button type="submit">Search Ride</button>
    </form>
    <div class="hero"><div id="map"></div></div>
    <div id="searchResults" class="hero"></div>
  </div>
</main>

<footer>
  &copy; 2025 SmartPool. All rights reserved.
</footer>

<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
  const map = L.map('map').setView([20.5937, 78.9629], 5);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  const indiaBounds = L.latLngBounds([6.5546079, 68.1113787], [35.6745457, 97.395561]);
  map.setMaxBounds(indiaBounds);
  map.on('drag', () => map.panInsideBounds(indiaBounds, { animate: false }));

  async function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async function geocode(place) {
    const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&q=${encodeURIComponent(place)}`;
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json'
      }
    });
    const data = await response.json();
    if (data.length > 0) {
      return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
    }
    throw new Error("Location not found in India: " + place);
  }

  document.getElementById("searchRideForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const from = document.getElementById("from").value;
    const to = document.getElementById("to").value;

    try {
      await delay(1000);
      const coordsFrom = await geocode(from);
      await delay(1000);
      const coordsTo = await geocode(to);

      if (window.routeLine) map.removeLayer(window.routeLine);
      if (window.markers) window.markers.forEach(m => map.removeLayer(m));

      window.markers = [
        L.marker(coordsFrom).addTo(map).bindPopup(`From: ${from}`),
        L.marker(coordsTo).addTo(map).bindPopup(`To: ${to}`)
      ];

      window.routeLine = L.polyline([coordsFrom, coordsTo], { color: 'blue', weight: 5 }).addTo(map);
      map.fitBounds(window.routeLine.getBounds());

      // Fetch search results from same file
      const res = await fetch("search_ride.php", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
      });

      const html = await res.text();
      document.getElementById("searchResults").innerHTML = html;

    } catch (err) {
      alert("Map Error: " + err.message);
    }
  });
</script>

</body>
</html>
