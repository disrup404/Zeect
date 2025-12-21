<?php  
session_start();  
include 'db_connect.php';  
?>  
<!DOCTYPE html>  
<html>  
<head>  
  <meta charset="UTF-8">  
  <meta name="viewport" content="width=device-width, initial-scale=1.0">  
  <title>Cart</title>  
  <link rel="stylesheet" href="assets/cartstyle.css">  
</head>  
<body>  
  <header>  
    <h1>My Cart</h1>  
  </header>  

<?php if (!empty($_SESSION['message'])): ?>  
  <div class="alert-message"><?php echo htmlspecialchars($_SESSION['message']); unset($_SESSION['message']); ?></div>  
<?php endif; ?>  

<?php if (!empty($_SESSION['cart'])): ?>  
  <?php $total = 0; ?>  
  <div class="cart-container">  
    <?php foreach ($_SESSION['cart'] as $item):   
        $itemId = isset($item['id']) ? $item['id'] : (isset($item['product_id']) ? $item['product_id'] : 0);  
        $name = $item['name'];  
        $price = $item['price'];  
        $qty = $item['quantity'];  
        $img = $item['image'];  
        $subtotal = $price * $qty;  
        $total += $subtotal;  
    ?>  
      <div class="cart-item">  
        <img src="<?php echo htmlspecialchars($img); ?>" alt="<?php echo htmlspecialchars($name); ?>" class="cart-image">  
        <div>  
          <h3><?php echo htmlspecialchars($name); ?></h3>  
          <p>₦<?php echo number_format($price,2); ?> × <?php echo $qty; ?></p>  
        </div>  
        <p><strong>₦<?php echo number_format($subtotal,2); ?></strong></p>  
        <div>  
          <a href="remove_from_cart.php?id=<?php echo $itemId; ?>" class="btn-remove">Remove</a>  
        </div>  
      </div>  
    <?php endforeach; ?>  

    <div class="checkout-section">  
      <h3>Total: ₦<?php echo number_format($total,2); ?></h3>  
      <button id="paystackBtn" class="order-btn">Proceed to Checkout</button>  
      <br><br>  
      <a href="index.php" class="order-btn">Back To Home</a>  
    </div>  
  </div>  

  <!-- ✅ Paystack Script -->
  <script src="https://js.paystack.co/v1/inline.js"></script>
  <script>
  document.addEventListener('DOMContentLoaded', function() {
    const paystackBtn = document.getElementById('paystackBtn');

    paystackBtn.addEventListener('click', function(e) {
      e.preventDefault();

      let handler = PaystackPop.setup({
        key: 'pk_test_6c603dbf724d49b796518369c9613ebe5be7fe40', // ✅ Your public key only
        email: '<?php echo isset($_SESSION["email"]) ? $_SESSION["email"] : "customer@example.com"; ?>', // Replace with user email from session
        amount: <?php echo intval($total * 100); ?>, // convert Naira to Kobo
        currency: 'NGN',
        ref: 'REF' + Math.floor((Math.random() * 1000000000) + 1), // unique reference
        callback: function(response) {
          // Redirect to verify_payment.php with reference
          window.location.href = 'verify_payment.php?reference=' + response.reference;
        },
        onClose: function() {
          alert('Transaction was not completed.');
        }
      });

      handler.openIframe();
    });
  });
  </script>

<?php else: ?>  
  <p>Your cart is empty.</p>  
<?php endif; ?>  
</body>  
</html>