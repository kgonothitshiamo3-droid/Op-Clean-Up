// ================================
// Op-Clean Up – Full Stack Website
// Backend: Node.js + Express + SQLite
// Frontend: HTML + CSS + JS (served statically)
// ================================

/* ---------- package.json ----------
{
  "name": "op-clean-up",
  "version": "1.0.0",
  "description": "Cleaning company website with bookings and contact leads",
  "main": "server.js",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "sqlite3": "^5.1.6",
    "body-parser": "^1.20.2",
    "cors": "^2.8.5"
  }
}
----------------------------------*/

/* ---------- server.js ---------- */
const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();

// PayFast configuration (SANDBOX)
const PAYFAST = {
  merchant_id: '10000100',
  merchant_key: '46f0cd694581a',
  passphrase: 'your_passphrase_here',
  sandbox: true
};();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static('public'));

const db = new sqlite3.Database('./database.db');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT,
    phone TEXT,
    message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    service TEXT,
    date TEXT,
    phone TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

app.post('/api/contact', (req, res) => {
  const { name, email, phone, message } = req.body;
  db.run(
    `INSERT INTO leads (name, email, phone, message) VALUES (?, ?, ?, ?)`,
    [name, email, phone, message],
    () => res.json({ success: true })
  );
});

app.post('/api/book', (req, res) => {
  const { name, service, date, phone, notes } = req.body;
  db.run(
    `INSERT INTO bookings (name, service, date, phone, notes) VALUES (?, ?, ?, ?, ?)`,
    [name, service, date, phone, notes],
    () => res.json({ success: true })
  );
});

// PayFast payment route
app.post('/api/pay', (req, res) => {
  const { amount, item_name, email } = req.body;

  const payfastUrl = PAYFAST.sandbox
    ? 'https://sandbox.payfast.co.za/eng/process'
    : 'https://www.payfast.co.za/eng/process';

  const params = new URLSearchParams({
    merchant_id: PAYFAST.merchant_id,
    merchant_key: PAYFAST.merchant_key,
    amount,
    item_name,
    email_address: email,
    return_url: 'https://yourdomain.co.za/success',
    cancel_url: 'https://yourdomain.co.za/cancel'
  });

  res.json({ url: `${payfastUrl}?${params.toString()}` });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

/* ---------- public/index.html ---------- */
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Op-Clean Up | Professional Cleaning Services</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
<header>
  <h1>Op-Clean Up</h1>
  <nav>
    <a href="#">Home</a>
    <a href="#services">Services</a>
    <a href="#pricing">Pricing</a>
    <a href="#contact">Contact</a>
  </nav>
</header>

<section class="hero">
  <h2>Professional Cleaning & Car Detailing</h2>
  <p>Pretoria | Homes | AirBnB | Hotels | Students | Vehicles</p>
  <a class="btn" href="https://wa.me/27XXXXXXXXX">WhatsApp Us</a>
</section>

<section id="services">
  <h2>Our Services</h2>
  <ul>
    <li>Residential Cleaning</li>
    <li>AirBnB & Hotel Cleaning</li>
    <li>Student Accommodation</li>
    <li>Car Detailing</li>
  </ul>
</section>

<section id="pricing">
  <h2>Pricing</h2>
  <p>Flexible and competitive pricing based on service size.</p>
</section>

<section id="contact">
  <h2>Book or Contact Us</h2>
  <form id="contactForm">
    <input placeholder="Name" required />
    <input placeholder="Phone" required />
    <textarea placeholder="Message"></textarea>
    <button>Send</button>
  </form>
</section>

<script src="script.js"></script>
</body>
</html>

/* ---------- public/style.css ---------- */
body { font-family: Arial; margin: 0; background: #f5fefe; }
header { background: #2eb8b8; color: white; padding: 1rem; display: flex; justify-content: space-between; }
nav a { color: white; margin-left: 10px; text-decoration: none; }
.hero { padding: 2rem; background: linear-gradient(#2eb8b8, #87ceeb); color: white; text-align: center; }
.btn { background: white; color: #2eb8b8; padding: 10px 20px; text-decoration: none; border-radius: 20px; }
section { padding: 2rem; }
form input, textarea { width: 100%; margin: 5px 0; padding: 10px; }
button { background: #2eb8b8; color: white; border: none; padding: 10px; width: 100%; }

/* ---------- public/script.js ---------- */
document.getElementById('contactForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  alert('Thank you! We will contact you shortly.');
});
