# STYLEZORA Customer Website — Multi-page Frontend

A React + Vite customer-facing rental marketplace frontend, expanded from the earlier homepage-only starter. The implementation follows the STYLEZORA customer design reference (the six customer design sheets in `STYLEZORA_All_13_UI_Designs_Complete.pdf`) and keeps the premium black / cream / beige / gold visual direction.

## Included customer pages / flows

- Home
- Curated Collections
- Shop All / catalog with category selection, search and sorting
- Product Details (gallery, size, rental duration, date selection, wishlist and add-to-bag)
- Wishlist
- Shopping Bag
- Checkout (contact/delivery, payment selection, review)
- Booking Confirmation
- Track Your Order
- My Bookings / Booking Details
- My Returns / Return Request / Refund Status
- My Profile / Edit Profile
- Saved Addresses
- Payment Methods
- Notifications
- Help & Support / FAQ
- Size Guide / How It Works / About StyleZora / Contact Us
- Cancellation Policy / Return & Refund Policy / Privacy Policy / Terms & Conditions
- 404 Page content state

## Run locally

```bash
npm install
npm run dev
```

## Notes

- This is a frontend prototype. Product data, cart, wishlist and checkout progression use local React state for demonstration.
- No backend, database, authentication, payment gateway, live inventory, shipping provider or transactional email is connected.
- Replace demo product content/images and connect the approved production APIs before launch.
- Google Fonts and Unsplash images are loaded from their public URLs, so an internet connection is needed for those assets.
