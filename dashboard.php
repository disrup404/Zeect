<?php
include('db_connect.php');
session_start();
if (!isset($_SESSION['admin'])) {
    header("Location: admin_login.php");
    exit();
}

// Handle Delete
if (isset($_GET['delete'])) {
    $id = intval($_GET['delete']);
    mysqli_query($conn, "DELETE FROM products WHERE id = $id");
    header("Location: admin_dashboard.php");
    exit();
}

// Handle Toggle Stock
if (isset($_GET['toggle'])) {
    $id = intval($_GET['toggle']);
    $result = mysqli_query($conn, "SELECT status FROM products WHERE id = $id");
    $row = mysqli_fetch_assoc($result);
    $new_status = ($row['status'] === 'In Stock') ? 'Out of Stock' : 'In Stock';
    mysqli_query($conn, "UPDATE products SET status='$new_status' WHERE id=$id");
    header("Location: admin_dashboard.php");
    exit();
}

// Fetch all products
$products = mysqli_query($conn, "SELECT * FROM products ORDER BY id DESC");
?>

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admin Dashboard - Zeects</title>
  <link rel="stylesheet" href="assets/style.css">
  <style>
    body {
      font-family: 'Poppins', sans-serif;
      background: #f4f4f4;
      margin: 0;
      padding: 0;
    }
    .container {
      width: 95%;
      max-width: 1100px;
      margin: 20px auto;
      background: white;
      padding: 20px;
      border-radius: 10px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    h2 {
      text-align: center;
      color: #333;
      margin-bottom: 20px;
    }
    .top-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      margin-bottom: 20px;
    }
    .top-bar a {
      text-decoration: none;
      padding: 10px 15px;
      border-radius: 6px;
      color: white;
      font-weight: 600;
    }
    .add-btn { background: #28a745; }
    .logout-btn { background: #dc3545; }

    table {
      width: 100%;
      border-collapse: collapse;
      overflow-x: auto;
    }
    th, td {
      border: 1px solid #ddd;
      padding: 10px;
      text-align: center;
      font-size: 14px;
    }
    th {
      background: #222;
      color: #fff;
    }
    td img {
      width: 60px;
      border-radius: 8px;
    }
    .in {
      color: green;
      font-weight: bold;
    }
    .out {
      color: crimson;
      font-weight: bold;
    }
    a.btn {
      display: inline-block;
      padding: 5px 10px;
      border-radius: 5px;
      color: white;
      font-size: 13px;
      text-decoration: none;
    }
    .toggle { background: #007bff; }
    .delete { background: #dc3545; }

    /* Responsive Table (Scroll on small screens) */
    .table-wrapper {
      width: 100%;
      overflow-x: auto;
    }

    /* 📱 Mobile View Adjustments */
    @media (max-width: 768px) {
      .container {
        width: 98%;
        padding: 15px;
      }
      h2 {
        font-size: 18px;
      }
      th, td {
        font-size: 13px;
        padding: 8px;
      }
      td img {
        width: 45px;
      }
      .top-bar {
        flex-direction: column;
        gap: 10px;
      }
      .top-bar a {
        width: 100%;
        text-align: center;
      }
    }

    /* 📱 Ultra-small screens */
    @media (max-width: 480px) {
      th, td {
        font-size: 12px;
      }
      h2 {
        font-size: 16px;
      }
    }
  </style>
</head>
<body>

<div class="container">
  <h2>Admin Dashboard</h2>

  <div class="top-bar">
    <a href="add_product.php" class="add-btn">+ Add New Product</a>
    <a href="payment.php" class="add-btn">Manage Transactions</a>
    <a href="logout.php" class="logout-btn">Logout</a>
  </div>

  <div class="table-wrapper">
    <table>
      <tr>
        <th>ID</th>
        <th>Image</th>
        <th>Name</th>
        <th>Category</th>
        <th>Price</th>
        <th>Status</th>
        <th>Actions</th>
      </tr>

      <?php while ($row = mysqli_fetch_assoc($products)) { ?>
      <tr>
        <td><?= $row['id'] ?></td>
        <td><img src="<?= $row['image'] ?>" alt="img"></td>
        <td><?= htmlspecialchars($row['name']) ?></td>
        <td><?= htmlspecialchars($row['category']) ?></td>
        <td>₦<?= number_format($row['price'], 2) ?></td>
        <td class="<?= $row['status'] === 'In Stock' ? 'in' : 'out' ?>"><?= $row['status'] ?></td>
        <td>
          <a href="?toggle=<?= $row['id'] ?>" class="btn toggle">Toggle Stock</a>
          <a href="?delete=<?= $row['id'] ?>" class="btn delete" onclick="return confirm('Delete this product?')">Delete</a>
        </td>
      </tr>
      <?php } ?>
    </table>
  </div>
</div>

</body>
</html>