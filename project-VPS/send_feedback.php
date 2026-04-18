<?php
include("db.php");

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $name = trim($_POST["name"] ?? "");
    $feedback = trim($_POST["feedback"] ?? "");

    if ($name === "" || $feedback === "") {
        echo "Failed";
        exit;
    }

    $stmt = $conn->prepare("INSERT INTO feedback (name, message, created_at) VALUES (?, ?, NOW())");
    $stmt->bind_param("ss", $name, $feedback);

    if ($stmt->execute()) {
        echo "Success";
    } else {
        echo "Failed";
    }
}
?>