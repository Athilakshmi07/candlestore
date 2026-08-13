# CandleGlow Server (Backend)

This is the Express backend API for the CandleGlow e-commerce store. It securely manages user data, products, orders, and administrative actions using MongoDB.

## Tech Stack
- **Node.js & Express** for the server framework.
- **MongoDB & Mongoose** for database architecture and modeling.
- **Cloudinary** for scalable image uploads (specifically for photo reviews).
- **Stripe** for payment intents and secure transaction processing.
- **Nodemailer** for sending asynchronous email notifications (order receipts, status updates).
- **XLSX** for processing bulk product imports via Excel.

## Core Models & Architecture
- **User:** Stores profile info, roles (user/admin), Wick Points balance, Wishlist array, Saved Cart (including custom candle details), and Subscription status.
- **Product:** Contains standard e-commerce fields plus `mood`, `scentProfile`, `burnTime`, and an array of `waitlistEmails` for out-of-stock items.
- **Order:** Tracks the user, items purchased (including custom `jarSize`/`labelText` details), total price, shipping address, and delivery status.
- **Review:** Links to a product and user, storing ratings, comments, and an array of uploaded image URLs.

## Key API Endpoints & Features

### 1. Product Management (`/api/products`)
- `GET /`: Retrieves all products. Supports complex query strings for filtering by mood, scent profile, and burn time.
- `POST /`: Admin only. Creates a new product.
- `POST /bulk`: Admin only. Accepts a `.xlsx` file upload to create multiple products at once.
- `POST /:id/notify`: Adds a user's email to a product's waitlist when it is out of stock. When an Admin updates the stock back to >0, the backend simulates sending a restock email to everyone on the waitlist and clears the array.

### 2. User & Account Management (`/api/users`)
- `PUT /`: Upserts a user document upon Firebase login.
- `PUT /cart`: Persists the user's active shopping cart to the database, allowing cross-device syncing.
- `PUT /wishlist`: Toggles a product ID in the user's wishlist array.
- `DELETE /subscription/:email`: Allows a user to immediately cancel their active monthly subscription box.

### 3. Orders & Loyalty Program (`/api/orders`)
- `POST /`: Creates a new order, decrements product stock, processes Stripe payment intents, and triggers a confirmation email.
  - **Wick Points:** Automatically calculates and awards Wick Points (10 points per $1 spent) to the user's profile during order creation. Also deducts any redeemed points.
  - **Subscriptions:** If the order payload flags a "Subscription Box", the backend automatically updates the user's profile to mark them as an active subscriber.
- `PUT /:id`: Admin only. Updates order statuses (e.g., Pending -> Shipped) and triggers a status update email to the customer.

### 4. Reviews (`/api/reviews`)
- `POST /`: Submits a new review.
- `POST /upload`: Handles `multipart/form-data` image uploads for photo reviews, streaming the buffers directly to Cloudinary and returning the hosted URLs.

### 5. Automated Tasks (Cron Jobs)
- Scheduled background tasks run on the server to maintain database health (e.g., archiving or purging old activity logs to save space).

## Running Locally
1. `npm install`
2. Create a `.env` file referencing `.env.example` (ensure `MONGO_URI`, `STRIPE_SECRET_KEY`, and `CLOUDINARY_URL` are set).
3. `npm run dev` to start the server with Nodemon.
