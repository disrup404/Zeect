<?php
session_start();

// require login (optional)
// if (!isset($_SESSION['user_id'])) { header('Location: login.php'); exit; }

if (isset($_GET['id'])) {
    $remove_id = intval($_GET['id']);

    if (!empty($_SESSION['cart'])) {
        foreach ($_SESSION['cart'] as $index => $item) {
            // each $item has ['id'] or ['product_id'] depending on your cart structure
            $itemId = isset($item['id']) ? intval($item['id']) : (isset($item['product_id']) ? intval($item['product_id']) : 0);

            if ($itemId === $remove_id) {
                unset($_SESSION['cart'][$index]);
                // reindex array so indexes are 0..n-1
                $_SESSION['cart'] = array_values($_SESSION['cart']);
                $_SESSION['message'] = 'Item removed from cart.';
                break;
            }
        }
    }
}

header('Location: cart.php');
exit();