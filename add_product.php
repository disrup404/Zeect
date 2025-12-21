<?php
include 'db_connect.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Sanitize form inputs to avoid SQL errors and injections
    $name = mysqli_real_escape_string($conn, $_POST['name']);
    $category = mysqli_real_escape_string($conn, $_POST['category']);
    $price = mysqli_real_escape_string($conn, $_POST['price']);
    $desc = mysqli_real_escape_string($conn, $_POST['description']);

    // Handle file upload
    $image = $_FILES['image']['name'];
    $tmp_name = $_FILES['image']['tmp_name'];

    // Ensure upload folder exists
    $target_dir = "uploads/";
    if (!is_dir($target_dir)) {
        mkdir($target_dir, 0777, true);
    }

    // Unique filename to avoid overwriting
    $target_file = $target_dir . uniqid() . "_" . basename($image);

    if (move_uploaded_file($tmp_name, $target_file)) {
        // SQL query
        $sql = "INSERT INTO products (name, category, price, description, image)
                VALUES ('$name', '$category', '$price', '$desc', '$target_file')";

        if (mysqli_query($conn, $sql)) {
            echo "<p style='color: green;'>✅ Product added successfully!</p>";
        } else {
            echo "<p style='color: red;'>❌ Database Error: " . mysqli_error($conn) . "</p>";
        }
    } else {
        echo "<p style='color: red;'>⚠️ Failed to upload image.</p>";
    }
}
?>


<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Add Product</title>
    <link rel="stylesheet" href="assets/cstyle.css">
</head>
<body>
<div class="dashboard">
    <h2>Add New Product</h2>
    <p style="color:green;"><?php echo $message; ?></p>

    <form id="addProductForm" method="POST" enctype="multipart/form-data">
        <input type="text" name="name" placeholder="Product Name" required><br>
        <input type="text" name="category" placeholder="Category (e.g. Lotion, Soap)" required><br>
        <input type="number" step="0.01" name="price" placeholder="Price" required><br>
        <textarea name="description" placeholder="Product Description" rows="4"></textarea><br>
        <input type="file" name="image" required><br>
        <button type="submit" name="submit">Add Product</button>
    </form>

    <br><a href="dashboard.php">⬅ Back to Dashboard</a>
</div>
</body>
</html>
