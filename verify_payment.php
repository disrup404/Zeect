<?php
session_start();
include 'db_connect.php'; // your DB connection

// PAYSTACK SECRET key
getenv('PAYSTACK_SECRET_KEY');

// Check if reference is provided
if (!isset($_GET['reference'])) {
    die("No payment reference supplied.");
}

$reference = $_GET['reference'];

// 1️⃣ Verify transaction with Paystack
$url = 'https://api.paystack.co/transaction/verify/' . urlencode($reference);

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    "Authorization: Bearer $secret_key",
    "Cache-Control: no-cache",
]);

$response = curl_exec($ch);
curl_close($ch);

$result = json_decode($response, true);

if (!$result || !isset($result['data']['status'])) {
    die("Unable to verify payment.");
}

// 2️⃣ Check if payment was successful
if ($result['data']['status'] === 'success') {

    $user_email = isset($_SESSION['email']) ? $_SESSION['email'] : 'guest@example.com';
    $total = 0;
    $items_list = '';

    if (!empty($_SESSION['cart'])) {
        foreach ($_SESSION['cart'] as $item) {
            $name = $item['name'];
            $qty = $item['quantity'];
            $price = $item['price'];
            $subtotal = $qty * $price;
            $total += $subtotal;
            $items_list .= "$name (x$qty), ";
        }
    }

    // Insert payment into database
    $stmt = $conn->prepare("INSERT INTO payments (user_email, reference, amount, items, status, payment_date) VALUES (?, ?, ?, ?, ?, NOW())");
    $stmt->bind_param(
        "ssdss",
        $user_email,
        $reference,
        $total,
        $items_list,
        $result['data']['status']
    );

    if ($stmt->execute()) {
        // Clear cart
        unset($_SESSION['cart']);
        echo "<h2>Payment Successful ✅</h2>";
        echo "<p>Reference: $reference</p>";
        echo "<p>Amount Paid: ₦" . number_format($total, 2) . "</p>";
        echo "<a href='index.php'>Return to Home</a>";
    } else {
        echo "Error saving payment record: " . $conn->error;
    }

} else {
    echo "<h2>Payment Failed ❌</h2>";
    echo "<p>Status: " . htmlspecialchars($result['data']['status']) . "</p>";
    echo "<a href='cart.php'>Return to Cart</a>";
}
?>