# CandleGlow Client (Frontend)

This is the React frontend for the CandleGlow e-commerce application. It is built using Vite and provides a fast, modern user experience with a focus on premium aesthetics, leveraging glassmorphism and subtle animations.

## Tech Stack
- **React 18**
- **React Router** for declarative routing.
- **Axios** for API requests.
- **React Hook Form** for form validation.
- **React Awesome Reveal** for scroll animations.
- **Stripe Elements** for secure payments.
- **SweetAlert2** for beautiful popups.

## Pages & Key Features

### 1. Home (`/`)
- A visually striking hero section with call-to-action buttons.
- Features a "Bestsellers" section pulling top-rated products from the backend.
- Promotes the monthly subscription service and custom candle builder.

### 2. Explore (`/explore`)
- **Product Listing & Filtering:** Users can browse all candles and filter them by Scent Profile (Top, Mid, Base notes), Mood, and Burn Time.
- **Quick View:** A glassmorphism modal allows users to see product details and add items to their cart without leaving the page.
- **Out of Stock State:** Automatically changes the "Add to Cart" button to a "Notify Me" (Waitlist) form when stock reaches 0.

### 3. Product Details (`/product/:id`)
- Deep dive into a specific candle's attributes (fragrance notes, burn time, size).
- **Photo Reviews:** Users can leave ratings, textual feedback, and upload multiple photo attachments via a responsive gallery UI.

### 4. Custom Candle Builder (`/custom-candle`)
- A 3-step interactive form to design a personalized candle.
- **Step 1:** Select jar size (8oz, 16oz).
- **Step 2:** Select the base scent.
- **Step 3:** Enter a custom message for the label.
- A live preview updates in real-time as the user makes their selections.

### 5. Subscription Box (`/subscribe`)
- Marketing page for the "Candle of the Month Club".
- Outlines the benefits (free shipping, sample items, discounts).
- One-click addition to the cart for a recurring subscription item.

### 6. Cart & Checkout (`/cart`)
- **Cart Syncing:** Cart is saved to the user's database profile to persist across devices.
- **Wick Points Redemption:** Users can toggle to apply their earned loyalty points (Wick Points) for an instant discount on their total.
- **Stripe Integration:** Embedded Stripe payment element for seamless and secure checkout.

### 7. User Dashboard (`/dashboard`)
- **Order History:** View past orders and their status (Pending, Shipped, Delivered).
- **Loyalty Program:** Displays the current Wick Points balance.
- **Subscription Management:** Shows active subscription status and provides a 1-click "Cancel" button.
- **Saved Addresses:** Manage default shipping addresses.

### 8. Wishlist (`/wishlist`)
- A dedicated page for users to save products they are interested in buying later.

### 9. Admin Dashboard (`/admin`)
- **Protected Route:** Only accessible to users with the `admin` role.
- **Order Management:** View all user orders and update statuses (e.g., mark as "Shipped").
- **Product Management:** Add, edit, and delete products. Includes an Excel bulk-upload feature (`.xlsx`) to rapidly import inventory, as well as an export feature.

## Running Locally
1. `npm install`
2. Create a `.env` file based on your environment (ensure `VITE_API_URL` is set).
3. `npm run dev`
