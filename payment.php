<?php
include('db_connect.php');
session_start();
if (!isset($_SESSION['admin'])) {
    header("Location: admin_login.php");
    exit();
}

// Fetch all payments
$query = "SELECT * FROM payments ORDER BY payment_date DESC";
$result = mysqli_query($conn, $query);
?>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Payment Management</title>
    <style>
        header h2 {
          justify-content: center;
          align-items: center
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }
        th {
            background-color: #d63384;
            color: white;
        }
        tr:hover {
            background-color: #f2f2f2;
        }
        .status-success { color: green; font-weight: bold; }
        .status-failed { color: red; font-weight: bold; }
    </style>
</head>
<body>
   <header>
     <h2 style="justify-content: center; align-items: center;">Payment Management</h2>
   </header>
    <table>
        <thead>
            <tr class="">
                <th>ID</th>
                <th>User Email</th>
                <th>Reference</th>
                <th>Amount (₦)</th>
                <th>Items</th>
                <th>Status</th>
                <th>Payment Date</th>
            </tr>
        </thead>
        <tbody>
        <?php if(mysqli_num_rows($result) > 0): ?>
            <?php while($row = mysqli_fetch_assoc($result)): ?>
            <tr>
                <td><?php echo $row['id']; ?></td>
                <td><?php echo htmlspecialchars($row['user_email']); ?></td>
                <td><?php echo htmlspecialchars($row['reference']); ?></td>
                <td><?php echo number_format($row['amount'], 2); ?></td>
                <td><?php echo htmlspecialchars($row['items']); ?></td>
                <td class="<?php echo ($row['status'] === 'success') ? 'status-success' : 'status-failed'; ?>">
                    <?php echo htmlspecialchars($row['status']); ?>
                </td>
                <td><?php echo $row['payment_date']; ?></td>
            </tr>
            <?php endwhile; ?>
        <?php else: ?>
            <tr>
                <td colspan="7" style="text-align:center;">No payments found</td>
            </tr>
        <?php endif; ?>
        </tbody>
    </table>
</body>
</html>