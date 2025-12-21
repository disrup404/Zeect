<?php
session_start();
include('db_connect.php');
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Zeecity Cosmetics</title>
  <link rel="stylesheet" href="assets/style.css">
</head>
<body>
  <header>
    <h1><marquee behavior="" direction="left">Zeecity Cosmetics</marquee></h1>
    <nav id="navMenu">
      <ul>
        <li><a href="index.php">Home</a></li>
        <li><a href="#">Categories</a></li>
        <li><a href="#">Products</a></li>
        <li><a href="#">About</a></li>

        <?php if (isset($_SESSION['user_id'])): ?>
          <li><a href="cart.php">🛒 Cart</a></li>
          <li><a href="user_logout.php">Logout</a></li>
        <?php else: ?>
          <li><a href="login.php">Login</a></li>
          <li><a href="signup.php">Signup</a></li>
        <?php endif; ?>
      </ul>
    </nav>
  </header>

  <section class="hero">
    <h2>Discover Your Beauty, Naturally</h2>
    <p>Shop premium skincare, haircare, kids cream, and body products at Zeecity Cosmetics.</p>
  </section>

  <section class="categories">
    <h2>Categories</h2>
    <div class="category-list">
      <button class="filter-btn" data-category="all" class="active">All</button>
      <button class="filter-btn" data-category="Face Cream">Face Cream</button>
      <button class="filter-btn" data-category="Kids Cream">Kids Cream</button>
      <button class="filter-btn" data-category="Lotion">Body Lotion</button>
      <button class="filter-btn" data-category="Soap">Soap</button>
      <button class="filter-btn" data-category="Hair Care">Hair Care</button>
      <button class="filter-btn" data-category="Perfume">Perfume</button>
    </div>
  </section>

  <section class="products">
    <h2 style="margin: 10px;">Our Products</h2>
    <div class="product-grid" id="productGrid">
      <?php
        $query = "SELECT * FROM products ORDER BY id DESC";
        $result = mysqli_query($conn, $query);

        if (mysqli_num_rows($result) > 0) {
          echo '<div class="products-container">';

          while ($row = mysqli_fetch_assoc($result)) {
            $id = $row['id'];
            $name = htmlspecialchars($row['name']);
            $category = htmlspecialchars($row['category']);
            $desc = htmlspecialchars($row['description']);
            $img = htmlspecialchars($row['image']);
            $price = number_format($row['price'], 2);
            $raw_price = $row['price'];

            echo "<div class='product-card' data-category='{$category}'>
                    <div class='product-image'>
                      <img src='{$img}' alt='{$name}' class='product-image'>
                    </div>
                    <div class='product-info'>
                      <h3>{$name}</h3>
                      <p class='category'>{$category}</p>
                      <p class='description'>{$desc}</p>
                      <p class='price'>₦{$price}</p>";

            if (isset($_SESSION['user_id'])) {
              echo "<form method='POST' action='add_to_cart.php'>
                      <input type='hidden' name='product_id' value='{$id}'>
                      <input type='hidden' name='name' value='{$name}'>
                      <input type='hidden' name='price' value='{$raw_price}'>
                      <button type='submit' class='order-btn'>Add to Cart</button>
                    </form>";
            } else {
              echo "<a class='login-to-order-btn' href='login.php'>Add to Cart</a>";
            }

            echo "</div></div>";
          }
          echo '</div>';
        } else {
          echo '<p>No products available yet.</p>';
        }
      ?>
    </div>
  </section>

  <footer style="display: grid;">
    <p>&copy; 2025 Zeecity Cosmetics. All Rights Reserved.</p>
    <p style="font-size: 12px;">
      <a href="admin_login.php" style="color:white; text-decoration: none;">Admin Login</a>
    </p>
  </footer>

  <!-- Image popup -->
  <div id="imageModal" class="image-modal">
    <span class="close-btn">&times;</span>
    <img class="modal-content" id="modalImg">
  </div>

  <script>
    const modal = document.getElementById("imageModal");
    const modalImg = document.getElementById("modalImg");
    const closeBtn = document.querySelector(".close-btn");

    document.querySelectorAll(".product-image img").forEach(img => {
      img.addEventListener("click", () => {
        modal.style.display = "flex";
        modalImg.src = img.src;
      });
    });

    closeBtn.addEventListener("click", () => {
      modal.style.display = "none";
    });

    window.addEventListener("click", (e) => {
      if (e.target === modal) modal.style.display = "none";
    });
  </script>

  <script src="assets/script.js"></script>
</body>
<?php if (isset($_SESSION['message'])): ?>
  <div class="alert-message">
    <?php 
      echo htmlspecialchars($_SESSION['message']); 
      unset($_SESSION['message']); 
    ?>
  </div>
<?php endif; ?>
</html>
