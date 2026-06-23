-- Create database and a dedicated user for the application
CREATE DATABASE IF NOT EXISTS `bhel_hpvp_gatepass` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create dedicated user (change the password before running on production)
CREATE USER IF NOT EXISTS 'hpvp_user'@'localhost' IDENTIFIED BY 'strong_password_here';

-- Grant privileges
GRANT ALL PRIVILEGES ON `bhel_hpvp_gatepass`.* TO 'hpvp_user'@'localhost';
FLUSH PRIVILEGES;

-- Verify
SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = 'bhel_hpvp_gatepass';
