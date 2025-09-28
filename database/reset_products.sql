-- Reset products table
-- WARNING: This will delete all product data

-- Delete all products
DELETE FROM products;

-- Reset the sequence
ALTER SEQUENCE products_id_seq RESTART WITH 1;

-- Insert sample products
INSERT INTO products (name, description, price, image_url, seller_id, is_approved, stock_quantity, category)
VALUES 
    ('Wireless Bluetooth Headphones', 'High-quality wireless headphones with noise cancellation and 30-hour battery life.', 99.99, '/uploads/headphones.jpg', 2, true, 25, 'electronics'),
    ('Organic Cotton T-Shirt', 'Comfortable 100% organic cotton t-shirt available in multiple colors.', 24.99, '/uploads/tshirt.jpg', 2, true, 50, 'clothing'),
    ('Smart Home LED Bulbs (Pack of 4)', 'WiFi-enabled LED bulbs that can be controlled via smartphone app.', 49.99, '/uploads/led-bulbs.jpg', 2, true, 15, 'home'),
    ('Vintage Leather Wallet', 'Handcrafted genuine leather wallet with RFID blocking technology.', 79.99, '/uploads/wallet.jpg', 2, true, 8, 'general'),
    ('Fitness Tracker Watch', 'Water-resistant fitness tracker with heart rate monitor and GPS.', 149.99, '/uploads/fitness-watch.jpg', 2, true, 12, 'electronics'),
    ('Artisan Coffee Beans (1lb)', 'Premium single-origin coffee beans roasted to perfection.', 18.99, '/uploads/coffee.jpg', 2, true, 30, 'general'),
    ('Yoga Mat Premium', 'Non-slip yoga mat made from eco-friendly materials.', 39.99, '/uploads/yoga-mat.jpg', 2, true, 20, 'sports'),
    ('Bluetooth Speaker', 'Portable waterproof Bluetooth speaker with 360-degree sound.', 69.99, '/uploads/speaker.jpg', 2, true, 18, 'electronics'),
    ('Handmade Ceramic Mug', 'Beautiful handcrafted ceramic mug perfect for coffee or tea.', 16.99, '/uploads/mug.jpg', 2, true, 35, 'home'),
    ('Wireless Phone Charger', 'Fast wireless charging pad compatible with all Qi-enabled devices.', 29.99, '/uploads/charger.jpg', 2, true, 22, 'electronics'),
    ('Denim Jacket', 'Classic denim jacket with modern fit and sustainable materials.', 89.99, '/uploads/jacket.jpg', 2, true, 14, 'clothing'),
    ('Indoor Plant Pot Set', 'Set of 3 ceramic plant pots with drainage holes and saucers.', 34.99, '/uploads/plant-pots.jpg', 2, true, 16, 'home'),
    ('Pending Product 1', 'This product is waiting for admin approval.', 19.99, '/uploads/pending1.jpg', 2, false, 5, 'general'),
    ('Pending Product 2', 'Another product awaiting approval from admin.', 29.99, '/uploads/pending2.jpg', 2, false, 3, 'electronics');

