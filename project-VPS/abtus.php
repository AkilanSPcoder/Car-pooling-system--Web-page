<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>About Us - SmartPool</title>
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
  <style>
    .info-box {
      background: linear-gradient(145deg, #e0f2f1, #ffffff);
      padding: 36px;
      border: 1px solid #80cbc4;
      border-radius: 24px;
      margin: 40px auto;
      max-width: 900px;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.1);
      color: #333;
    }

    .stats-container {
      display: flex;
      justify-content: space-around;
      text-align: center;
      margin-top: 30px;
      flex-wrap: wrap;
    }

    .stat-box {
      background: #00796B;
      padding: 20px;
      border-radius: 8px;
      margin: 10px;
      flex: 1 1 200px;
      color: white;
    }

    .stat-box h2 {
      margin: 0;
      font-size: 28px;
    }

    .stat-box p {
      margin: 5px 0 0;
    }
  </style>
</head>
<body>

<header>
  <h1>SmartPool</h1>
  <nav>
    <a href="index.html">Home</a>
      <a href="login.php">Login</a>
  </nav>
</header>
<style>
    .tab-buttons {
      display: flex;
      justify-content: center;
      gap: 20px;
      margin-bottom: 20px;
    }

    .tab-buttons button {
      padding: 10px 20px;
      border: none;
      background-color: #ff4d4f;
      color: white;
      font-weight: bold;
      border-radius: 20px;
      cursor: pointer;
      transition: background 0.3s ease;
    }

    .tab-buttons button.active,
    .tab-buttons button:hover {
      background-color: #e91e63;
    }

    .tab-content {
      display: none;
    }

    .tab-content.active {
      display: block;
    }

    .stats-container {
      display: flex;
      justify-content: space-around;
      text-align: center;
      margin-top: 30px;
      flex-wrap: wrap;
    }

    .stat-box {
      background: #685b5b;
      padding: 20px;
      border-radius: 8px;
      margin: 10px;
      flex: 1 1 200px;
    }

    .stat-box h2,
    .stat-box p {
      color: #fff;
    }
  </style>
<main>
  <div class="hero">
    <h2>About SmartPool</h2>
    <p>
      <strong>SmartPool</strong> is a sustainable carpooling platform built to reduce traffic congestion, support eco-friendly travel, and create smart commuting options.
    </p>
    <p>
      With SmartPool, users can easily offer or find rides across cities, institutions, and workplaces — securely and affordably. Our mission is to empower responsible mobility by building a trusted network of verified drivers and riders.
    </p>
    <p>
      Whether you're a student, professional, or traveler — SmartPool brings convenience, savings, and environmental benefits together in one platform.
    </p>
  </div>

  <div class="stats-container">
    <div class="stat-box">
      <h2>10,000+</h2>
      <p>Successful Rides</p>
    </div>
    <div class="stat-box">
      <h2>5,000+</h2>
      <p>Happy Members</p>
    </div>
    <div class="stat-box">
      <h2>50+</h2>
      <p>Cities Covered</p>
    </div>
    <div class="stat-box">
      <h2>200+</h2>
      <p>Verified Drivers</p>
    </div>
  </div>
</main>

<footer>
  &copy; 2025 SmartPool. All rights reserved.
</footer>

</body>
</html>
