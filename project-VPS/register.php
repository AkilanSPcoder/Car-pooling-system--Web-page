<?php
include("db.php");
$message = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $email = trim($_POST["email"]);
    $password = $_POST["password"];
    $username = trim($_POST["username"]);
    $role = $_POST["role"] ?? "";

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $message = "<p style='color: red;'>Invalid email format.</p>";
    } elseif (strlen($password) < 6) {
        $message = "<p style='color: red;'>Password must be at least 6 characters.</p>";
    } elseif (!in_array($role, ["driver", "passenger"], true)) {
        $message = "<p style='color: red;'>Please select a role.</p>";
    } else {
        $check = $conn->prepare("SELECT mailid FROM users WHERE mailid = ?");
        $check->bind_param("s", $email);
        $check->execute();
        $result = $check->get_result();

        if ($result && $result->num_rows > 0) {
            $message = "<p style='color: red;'>Email already registered.</p>";
        } else {
            $hashed = password_hash($password, PASSWORD_DEFAULT);
            $stmt = $conn->prepare("INSERT INTO users (uname, mailid, upwd, role) VALUES (?, ?, ?, ?)");
            $stmt->bind_param("ssss", $username, $email, $hashed, $role);

            if ($stmt->execute()) {
                $message = "<p style='color: green;'>Registered successfully. You can now <a href='login.php'>login</a>.</p>";
            } else {
                $message = "<p style='color: red;'>Error: " . htmlspecialchars($stmt->error) . "</p>";
            }
        }
    }
}
?>


<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Register - SmartPool</title>
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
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
</head>
<body>

<header>
  <h1>SmartPool</h1>
  <nav>
    <a href="index.html">Home</a>
    <a href="login.php">Login</a>
  </nav>
</header>

<main>
  <div class="hero">
    <h2>Create an Account</h2>
    <?php if ($message) echo $message; ?>
    <form method="post">
      
      <label for="username">Username:</label>
      <input type="text" name="username" id="username" required>

      <label for="email">Email:</label>
      <input type="email" name="email" id="email" required>

      <label for="role">Register as:</label>
      <select name="role" id="role" required>
        <option value="">Select Role</option>
        <option value="driver">Driver</option>
        <option value="passenger">Passenger</option>
        <option value="admin">Admin</option>
      </select>

      <label for="password">Password:</label>
      <input type="password" name="password" id="password" required>


      <button type="submit">Register</button>
    </form>

    <center>
      <p>Already have an account?</p>
      <div class="but">
        <a href="login.php">Login</a>
      </div>
    </center>
  </div>
</main>
    
<footer>
  &copy; 2025 SmartPool. All rights reserved.
</footer>

</body>
</html>
