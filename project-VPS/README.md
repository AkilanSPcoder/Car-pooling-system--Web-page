# SmartPool PHP Web Project

## Overview
A simple carpooling web project with:
- user registration and login
- driver ride postings
- passenger ride search
- feedback submission
- database-backed storage

## Setup
1. Import the database schema into MySQL/MariaDB:
   - Use `database1.sql` or `database.sql`
   - Example:
     ```sql
     SOURCE /path/to/project-VPS/database1.sql;
     ```

2. Ensure database credentials match `db.php`:
   - host: `localhost`
   - username: `root`
   - password: `root2007`
   - database: `pooling`

3. Run the project from a PHP-enabled server.
   - If using built-in PHP server:
     ```powershell
     cd "c:\Users\akila\OneDrive\Desktop\projects\web project - vps\project-VPS"
     php -S localhost:8000
     ```
   - Open `http://localhost:8000/index.html` in your browser.

## Notes
- `login.php` redirects drivers to `offer_ride.php`, passengers to `search_ride.php`, and admins to `admin_dashboard.php`.
- `register.php` supports driver/passenger/admin roles.
- `offer_ride.php` stores rides with driver ownership and shows posted rides.
- `search_ride.php` allows passengers to request rides.
- `my_bookings.php` shows passenger ride requests and enables booking cancellation.
- `my_rides.php` shows driver ride postings and links to manage requests.
- `driver_requests.php` allows drivers to approve or cancel booking requests.
- `admin_dashboard.php` shows all bookings and contact messages.
- `logout.php` ends the session and returns to the login page.
- Feedback is saved in the `feedback` table.
- Contact messages are saved in the `contact_messages` table.

## Files to use
- `index.html`
- `register.php`
- `login.php`
- `offer_ride.php`
- `search_ride.php`
- `my_bookings.php`
- `my_rides.php`
- `driver_requests.php`
- `admin_dashboard.php`
- `feedback.html`
- `contact.html`
- `send_feedback.php`
- `contact_submit.php`
- `book_ride.php`
- `booking_action.php`
- `db.php`
- `database1.sql`

## Troubleshooting
- If maps do not render, ensure network access to OpenStreetMap and Nominatim.
- If feedback fails, make sure the database and `feedback` table are created.
