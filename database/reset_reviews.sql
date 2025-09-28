-- Reset reviews table
-- WARNING: This will delete all review data

-- Delete all reviews
DELETE FROM reviews;

-- Reset the sequence
ALTER SEQUENCE reviews_id_seq RESTART WITH 1;

-- Insert sample reviews
INSERT INTO reviews (product_id, buyer_id, rating, comment)
VALUES 
    (1, 1, 5, 'Excellent headphones! Great sound quality and the battery lasts all day.'),
    (2, 1, 4, 'Very comfortable t-shirt. The organic cotton feels great against the skin.'),
    (3, 1, 5, 'Love these smart bulbs! Easy to set up and the app works perfectly.'),
    (4, 1, 4, 'Beautiful wallet, well-crafted. The RFID blocking is a nice feature.'),
    (5, 1, 5, 'Amazing fitness tracker! Accurate heart rate monitoring and GPS works great.'),
    (6, 1, 4, 'Great coffee beans, very aromatic and smooth taste.'),
    (7, 1, 5, 'Perfect yoga mat! Non-slip surface and comfortable thickness.'),
    (8, 1, 4, 'Good speaker with decent sound quality. Waterproof feature is handy.'),
    (9, 1, 5, 'Beautiful ceramic mug, perfect size and feels great in hand.'),
    (10, 1, 4, 'Fast wireless charging, works with my phone perfectly.'),
    (11, 1, 3, 'Nice jacket but runs a bit small. Good quality denim though.'),
    (12, 1, 5, 'Great plant pots! Good drainage and they look beautiful.'),
    
    -- Additional reviews for variety
    (1, 1, 4, 'Good headphones overall, but the noise cancellation could be better.'),
    (2, 1, 5, 'Love this shirt! Bought it in multiple colors.'),
    (3, 1, 4, 'Smart bulbs work well, but the app could be more intuitive.'),
    (4, 1, 5, 'High-quality leather wallet, worth the price.'),
    (5, 1, 4, 'Great fitness tracker, battery life is impressive.'),
    (6, 1, 5, 'Best coffee beans I have ever had!'),
    (7, 1, 4, 'Good yoga mat, very comfortable for long sessions.'),
    (8, 1, 3, 'Speaker is okay, sound quality is decent for the price.'),
    (9, 1, 5, 'Perfect mug for my morning coffee!'),
    (10, 1, 4, 'Wireless charger works as expected, fast charging.'),
    (11, 1, 4, 'Nice jacket, good fit and quality materials.'),
    (12, 1, 4, 'Good plant pots, drainage works well.');

