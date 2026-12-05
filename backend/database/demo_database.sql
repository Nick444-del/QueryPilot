CREATE DATABASE IF NOT EXISTS querypilot_demo
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE querypilot_demo;

CREATE TABLE IF NOT EXISTS vendors (
  vendor_id INT PRIMARY KEY AUTO_INCREMENT,
  vendor_name VARCHAR(120) NOT NULL,
  city VARCHAR(80) NOT NULL
);

CREATE TABLE IF NOT EXISTS invoices (
  invoice_id INT PRIMARY KEY AUTO_INCREMENT,
  vendor_id INT NOT NULL,
  invoice_date DATE NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  CONSTRAINT fk_invoices_vendor
    FOREIGN KEY (vendor_id) REFERENCES vendors(vendor_id)
);

CREATE TABLE IF NOT EXISTS bookings (
  booking_id INT PRIMARY KEY AUTO_INCREMENT,
  vendor_id INT NOT NULL,
  booking_date DATE NOT NULL,
  status VARCHAR(24) NOT NULL,
  CONSTRAINT fk_bookings_vendor
    FOREIGN KEY (vendor_id) REFERENCES vendors(vendor_id)
);

CREATE TABLE IF NOT EXISTS payments (
  payment_id INT PRIMARY KEY AUTO_INCREMENT,
  invoice_id INT NOT NULL,
  payment_amount DECIMAL(12, 2) NOT NULL,
  payment_date DATE NOT NULL,
  CONSTRAINT fk_payments_invoice
    FOREIGN KEY (invoice_id) REFERENCES invoices(invoice_id)
);

INSERT INTO vendors (vendor_id, vendor_name, city) VALUES
  (1, 'Northstar Office Supply', 'Pune'),
  (2, 'Blue River Catering', 'Bengaluru'),
  (3, 'Cedarline Transport', 'Hyderabad')
ON DUPLICATE KEY UPDATE vendor_name = VALUES(vendor_name), city = VALUES(city);

INSERT INTO invoices (invoice_id, vendor_id, invoice_date, amount) VALUES
  (1001, 1, '2026-09-04', 1250.00),
  (1002, 2, '2026-09-19', 2180.50),
  (1003, 1, '2026-10-06', 875.25),
  (1004, 3, '2026-10-22', 3420.00),
  (1005, 2, '2026-11-03', 1540.75)
ON DUPLICATE KEY UPDATE amount = VALUES(amount);

INSERT INTO bookings (booking_id, vendor_id, booking_date, status) VALUES
  (2001, 2, '2026-10-02', 'confirmed'),
  (2002, 3, '2026-10-14', 'completed'),
  (2003, 1, '2026-11-01', 'pending'),
  (2004, 2, '2026-11-12', 'confirmed')
ON DUPLICATE KEY UPDATE status = VALUES(status);

INSERT INTO payments (payment_id, invoice_id, payment_amount, payment_date) VALUES
  (3001, 1001, 1250.00, '2026-09-12'),
  (3002, 1002, 1000.00, '2026-09-30'),
  (3003, 1003, 875.25, '2026-10-14'),
  (3004, 1004, 1700.00, '2026-11-02'),
  (3005, 1005, 1540.75, '2026-11-15')
ON DUPLICATE KEY UPDATE payment_amount = VALUES(payment_amount);
