<?php
session_start();
include('db_connect.php');

if (!isset($_SESSION['user_id'])) {
    header("Location: login.php");
    exit;
}

$user_id = $_SESSION['user_id'];
$total_amount = 0;

$query = "SELECT c.id as cart_id, p.id as product_id, p.name, p.price, c.quantity
          FROM cart_items c
          JOIN products p ON c.product_id = p.id
          WHERE c.user_id = ?";
$stmt = $conn->prepare($query);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();
$cart_items = $result->fetch_all(MYSQLI_ASSOC);
$stmt->close();

foreach($cart_items as $item) {
    $total_amount += $item['price'] * $item['quantity'];
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Checkout - Zeecity Cosmetics</title>
<link rel="stylesheet" href="style.css">
<script src="https://js.paystack.co/v1/inline.js"></script>
</head>
<body>
<div class="container">
    <h2>Checkout</h2>
    <?php if(empty($cart_items)) { echo "<p style='text-align:center;'>Your cart is empty.</p>"; } else { ?>
    <p style="text-align:center; font-size:1.2rem;">Total: <strong>₦<?= number_format($total_amount,2) ?></strong></p>
    <button id="paystack-button" class="checkout-btn">Pay Now</button>
    <?php } ?>
</div>

<script>
document.getElementById('paystack-button').addEventListener('click', function() {
    var handler = PaystackPop.setup({
        key: 'YOUR_PUBLIC_KEY_HERE', // replace with your test/live key
        email: 'customer@example.com',
        amount: <?= $total_amount ?> * 100, // Paystack accepts amount in kobo
        currency: 'NGN',
        ref: '' + Math.floor((Math.random() * 1000000000) + 1),
        callback: function(response) {
            window.location = 'success.php?reference=' + response.reference;
        },
        onClose: function() {
            alert('Payment window closed.');
        }
    });
    handler.openIframe();
});
</script>
</body>
</html>