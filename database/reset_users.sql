-- Reset users table
-- WARNING: This will delete all user data except the default admin

-- Delete all users except admin
DELETE FROM users WHERE role != 'admin';

-- Reset the sequence
ALTER SEQUENCE users_id_seq RESTART WITH 1;

-- Insert default admin user (password: admin123)
INSERT INTO users (username, email, password, role, is_approved) 
VALUES ('admin', 'admin@sellora.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', true)
ON CONFLICT (email) DO NOTHING;

-- Insert sample users for testing
INSERT INTO users (username, email, password, role, is_approved) 
VALUES 
    ('john_doe', 'john@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'buyer', true),
    ('jane_seller', 'jane@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'seller', true),
    ('bob_seller', 'bob@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'seller', false)
ON CONFLICT (email) DO NOTHING;

