<?php
session_start();
include("db.php");
$error = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $email = trim($_POST["email"]);
    $password = $_POST["password"];
    $user_type = $_POST["user_type"] ?? "";

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error = "Please enter a valid email.";
    } elseif (empty($user_type)) {
        $error = "Please select a role.";
    } else {
        $stmt = $conn->prepare("SELECT upwd, uname, role FROM users WHERE mailid = ?");
        $stmt->bind_param("s", $email);
        $stmt->execute();
        $result = $stmt->get_result();

        if ($result && $result->num_rows === 1) {
            $row = $result->fetch_assoc();
            $hashed = $row['upwd'];

            if ($row['role'] !== $user_type) {
                $error = "Please login with the correct role for this account.";
            } elseif (password_verify($password, $hashed)) {
                $_SESSION["email"] = $email;
                $_SESSION["user_type"] = $user_type;
                $_SESSION["username"] = $row['uname'];

                if ($user_type === 'driver') {
                    header("Location: offer_ride.php");
                    exit();
                } elseif ($user_type === 'passenger') {
                    header("Location: search_ride.php");
                    exit();
                } elseif ($user_type === 'admin') {
                    header("Location: admin_dashboard.php");
                    exit();
                } else {
                    $error = "Invalid role selected.";
                }
            } else {
                $error = "Incorrect password.";
            }
        } else {
            $error = "Email not found.";
        }
    }
}
?>



<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Login - SmartPool</title>
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
</head>
<body>
<header>
  <h1>SmartPool</h1>
  <nav>
    <a href="index.html">Home</a>
  </nav>
</header>
<style>
    .but a {
      color: #fff;
      background:rgb(10, 10, 10);
      padding: 10px 20px;
      border-radius: 30px;
      text-decoration: none;
      font-weight: 600;
      transition: background 0.3s ease;
    }

    .but a:hover {
      background:rgb(35, 36, 36);
    }
  </style>
<main>
  <div class="hero">
    <h2>Login to Your Account</h2>
    <?php if (!empty($error)) echo "<p style='color:red;'>$error</p>"; ?>
    <form method="post">
      <label for="email">Email:</label>
      <input type="email" name="email" id="email" required>

      <label for="password">Password:</label>
      <input type="password" name="password" id="password" required>

      <label for="user_type">Login as:</label>
      <select name="user_type" id="user_type" required>
        <option value="">Select Role</option>
        <option value="driver">Driver</option>
        <option value="passenger">Passenger</option>
      </select>

      <button type="submit" name="b1">Login</button>
    </form>
    <center>
      <p>create account</p>
      <div class="but">
        <a href="register.php">register</a>
      </div>
    </center>
  </div>
</main>

<footer>
  &copy; 2025 SmartPool. All rights reserved.
</footer>

</body>
</html>
