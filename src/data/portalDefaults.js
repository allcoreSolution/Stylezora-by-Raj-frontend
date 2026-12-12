export const DEFAULT_CATEGORIES = [
  { id: 'c1', name: 'Lehengas', count: 3, active: true, desc: 'Bridal & Sangeet' },
  { id: 'c2', name: 'Sarees', count: 2, active: true, desc: 'Draped Elegance' },
  { id: 'c3', name: 'Gowns', count: 3, active: true, desc: 'Cocktail & Reception' },
  { id: 'c4', name: 'Anarkalis', count: 1, active: true, desc: 'Festive Silhouettes' },
  { id: 'c5', name: 'Menswear', count: 2, active: true, desc: 'Groomsmen & Royalty' },
  { id: 'c6', name: 'Accessories', count: 1, active: true, desc: 'Statement Jewellery' },
];

export const DEFAULT_VENDORS = [
  { id: 'VND-101', name: 'Royal Couture', city: 'New Delhi', outfits: 42, rating: 4.9, status: 'Approved' },
  { id: 'VND-102', name: "Men's Vogue", city: 'Mumbai', outfits: 28, rating: 4.8, status: 'Approved' },
  { id: 'VND-103', name: 'Elegant Drapes', city: 'Jaipur', outfits: 35, rating: 4.9, status: 'Approved' },
  { id: 'VND-104', name: 'Bridal House', city: 'Bengaluru', outfits: 19, rating: 4.7, status: 'Pending' },
];

export const DEFAULT_COUPONS = [
  { id: 'cp1', code: 'STYLE20', discount: '20% OFF', minOrder: 999, uses: 312, active: true },
  { id: 'cp2', code: 'WEDDING20', discount: '20% OFF', minOrder: 1999, uses: 184, active: true },
  { id: 'cp3', code: 'FESTIVE15', discount: '15% OFF', minOrder: 1200, uses: 96, active: false },
];

export const DEFAULT_BANNERS = [
  { id: 'bn1', title: 'The Wedding Guest Edit', slot: 'Home Hero', cta: 'Explore Looks', active: true },
  { id: 'bn2', title: 'Flat 20% Off Bridal Rentals', slot: 'Collections Promo', cta: 'Claim WEDDING20', active: true },
  { id: 'bn3', title: 'Zero Security Deposit Guarantee', slot: 'Top Announcement', cta: 'Learn More', active: true },
];

export const DEFAULT_DAMAGE_REPORTS = [
  { id: 'DMG-204', bookingId: 'SZ-B101', outfit: 'Embroidered Red Lehenga', customer: 'Ananya Singh', issue: 'Minor hem dust / bead loose', fee: 0, status: 'Resolved' },
  { id: 'DMG-205', bookingId: 'SZ-103479', outfit: 'Classic Ivory Sherwani', customer: 'Aman Gupta', issue: 'Coffee stain on cuff', fee: 350, status: 'Open' },
];

export const DEFAULT_SETTLEMENTS = [
  { id: 'STL-801', vendor: 'Royal Couture', gross: 48500, commission: 14550, net: 33950, status: 'Settled' },
  { id: 'STL-802', vendor: "Men's Vogue", gross: 29400, commission: 8820, net: 20580, status: 'Pending' },
  { id: 'STL-803', vendor: 'Elegant Drapes', gross: 36200, commission: 10860, net: 25340, status: 'Pending' },
];

export const DEFAULT_TICKETS = [
  { id: 'TKT-901', customer: 'Ananya Singh', subject: 'Need 1-day rental extension for sangeet', priority: 'High', status: 'Open' },
  { id: 'TKT-902', customer: 'Rohit Verma', subject: 'Size exchange M to L before dispatch', priority: 'Medium', status: 'Open' },
  { id: 'TKT-903', customer: 'Priya Sharma', subject: 'Pickup confirmation for tomorrow morning', priority: 'Low', status: 'Resolved' },
];

export const DEFAULT_SETTINGS = {
  storeName: 'StyleZora',
  supportEmail: 'hello@stylezora.com',
  commissionRate: 30,
  expressFee: 0,
  zeroDeposit: true,
  autoApproveListings: false,
};
