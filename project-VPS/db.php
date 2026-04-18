<?php
$conn = mysqli_connect("localhost", "root", "root2007", "pooling");
if (!$conn) {
    die("Database connection failed: " . mysqli_connect_error());
}
?>