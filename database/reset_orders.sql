-- Reset orders table
-- WARNING: This will delete all order data

-- Delete all order items first (due to foreign key constraints)
DELETE FROM order_items;

-- Delete all orders
DELETE FROM orders;

-- Reset the sequences
ALTER SEQUENCE orders_id_seq RESTART WITH 1;
ALTER SEQUENCE order_items_id_seq RESTART WITH 1;

-- Insert sample orders
INSERT INTO orders (buyer_id, total_amount, status, shipping_address)
VALUES 
    (1, 124.98, 'completed', '123 Main St, Anytown, USA 12345'),
    (1, 89.99, 'shipped', '123 Main St, Anytown, USA 12345'),
    (1, 199.98, 'processing', '123 Main St, Anytown, USA 12345');

-- Insert sample order items
INSERT INTO order_items (order_id, product_id, quantity, price)
VALUES 
    -- Order 1 items
    (1, 1, 1, 99.99),
    (1, 2, 1, 24.99),
    
    -- Order 2 items
    (2, 5, 1, 89.99),
    
    -- Order 3 items
    (3, 3, 2, 49.99),
    (3, 6, 2, 18.99),
    (3, 7, 1, 39.99);

