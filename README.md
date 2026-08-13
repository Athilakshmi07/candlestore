# CandleGlow E-Commerce Store

CandleGlow is a full-stack, premium e-commerce web application dedicated to selling artisanal candles. It features a modern, responsive frontend and a robust backend API.

## Features Built
Over the course of three major phases, we have implemented the following features:

### Core Features
- User Authentication (Login / Register) with Firebase integration.
- Admin & User Dashboards for managing orders and exploring products.
- Product listings, cart functionality, and Stripe checkout integration.
- Secure backend API with MongoDB, Express, and Mongoose.

### Phase 1: Discovery & Convenience
- **Enhanced Filtering:** Users can filter candles by Mood, Scent Profile (Top, Mid, Base notes), and Burn Time.
- **Quick View Modal:** A beautiful glassmorphism modal allows users to view product details and add to cart without leaving the Explore page.
- **Wishlist:** Logged-in users can save their favorite candles to a dedicated Wishlist page.

### Phase 2: Community & Engagement
- **Wick Points (Loyalty Program):** Users earn 10 points per $1 spent and can redeem them for discounts at checkout.
- **Photo Reviews:** The product reviews system supports uploading multiple photos, displayed in a horizontal gallery.
- **"Back in Stock" Notifications:** Out-of-stock products present a "Notify Me" form to join a waitlist, simulating an email alert when stock is replenished.

### Phase 3: Customization & Subscriptions
- **Custom Candle Builder:** A 3-step interactive form where users can select a jar size, pick a scent, and write a custom label. Custom candles are uniquely represented in the cart.
- **Monthly Subscription Box:** Users can subscribe to a "Candle of the Month Club" which is displayed as an active badge on their dashboard. Subscriptions can be managed and cancelled at any time.

## Project Structure
- `/client`: The React frontend application (built with Vite).
- `/server`: The Node.js/Express backend API.