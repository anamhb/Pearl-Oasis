/**
 * Pearl Oasis Restaurant — Data-Driven Deals, Combos & Promotional Strip Copy
 *
 * Uses strictly verified Pearl Oasis menu items and pricing (PKR) from
 * pearlOasisFullMenu.js along with existing optimized WebP food photography.
 * Portion-savings offers compare two half orders against a single full order
 * using exact menu math; combo platters and single wok combos list their exact
 * verified menu price and included items without invented discounts.
 */

import karahiBannerImg from '../assets/images/opt/dish-mutton-karahi.webp';
import chickenHandiImg from '../assets/Menu_images/opt/chicken handi.webp';
import bonelessFish1KgImg from '../assets/Menu_images/opt/boneless fish 1 kg.webp';
import oasisBbqPlatter2PersonsImg from '../assets/Menu_images/opt/oasis BBQ platter 2 persons.webp';
import oasisBbqPlatter3To4PersonsImg from '../assets/Menu_images/opt/oasis BBQ platter 3 to 4 persons.webp';
import oasisBbqPlatter5To6PersonsImg from '../assets/Menu_images/opt/oasis BBQ platter 5 to 6 persons.webp';
import chickenManchurianImg from '../assets/Menu_images/opt/chicken manchurain with rice.webp';
import chickenShashlikImg from '../assets/Menu_images/opt/chicken shashlik with rice.webp';

// Verified Karahi Half vs Full calculation
const HALF_KARAHI_PRICE = 1190;
const FULL_KARAHI_PRICE = 2090;
const TWO_HALVES_KARAHI_PRICE = HALF_KARAHI_PRICE * 2; // Rs. 2,380
const KARAHI_SAVINGS_AMOUNT = TWO_HALVES_KARAHI_PRICE - FULL_KARAHI_PRICE; // Rs. 290
const KARAHI_SAVINGS_PERCENT = Math.round((KARAHI_SAVINGS_AMOUNT / TWO_HALVES_KARAHI_PRICE) * 100); // 12%

// Verified Handi Half vs Full calculation
const HALF_HANDI_PRICE = 1450;
const FULL_HANDI_PRICE = 2550;
const TWO_HALVES_HANDI_PRICE = HALF_HANDI_PRICE * 2; // Rs. 2,900
const HANDI_SAVINGS_AMOUNT = TWO_HALVES_HANDI_PRICE - FULL_HANDI_PRICE; // Rs. 350
const HANDI_SAVINGS_PERCENT = Math.round((HANDI_SAVINGS_AMOUNT / TWO_HALVES_HANDI_PRICE) * 100); // 12%

// Verified Boneless Fish Half kg vs 1 kg calculation
const HALF_FISH_PRICE = 1800;
const FULL_FISH_PRICE = 3200;
const TWO_HALVES_FISH_PRICE = HALF_FISH_PRICE * 2; // Rs. 3,600
const FISH_SAVINGS_AMOUNT = TWO_HALVES_FISH_PRICE - FULL_FISH_PRICE; // Rs. 400
const FISH_SAVINGS_PERCENT = Math.round((FISH_SAVINGS_AMOUNT / TWO_HALVES_FISH_PRICE) * 100); // 11%

export const PROMO_STRIP_MESSAGES = [
  'Special Deals & Offers',
  'Exclusive Food Combos',
  "Don't Miss Our Latest Deals",
  'Full Karahi Savings & BBQ Sharing Platters',
  'Explore All Current Offers',
];

export const DEAL_OF_THE_WEEK = {
  id: 'deal-of-the-week-full-karahi',
  badge: 'Limited Time Offer',
  headingAccent: 'Deal',
  headingRest: 'of the Week',
  dishTitle: 'Full Chicken Karahi',
  description:
    'Enjoy our Full Chicken Karahi cooked fresh to order and save Rs. 290 compared to two Half orders.',
  menuItemId: 'karahi-chicken',
  menuMatchName: 'Chicken Karahi',
  menuCategoryId: 'karahi',
  category: 'Pakistani Karahi',
  variation: 'Full',
  portion: 'Serves 3–4',
  originalPrice: TWO_HALVES_KARAHI_PRICE,
  formattedOriginalPrice: `Rs. ${TWO_HALVES_KARAHI_PRICE.toLocaleString()}`,
  dealPrice: FULL_KARAHI_PRICE,
  formattedDealPrice: `Rs. ${FULL_KARAHI_PRICE.toLocaleString()}`,
  savingsAmount: KARAHI_SAVINGS_AMOUNT,
  savingsPercent: KARAHI_SAVINGS_PERCENT,
  savingsBadgeTop: 'Save',
  savingsBadgeValue: `${KARAHI_SAVINGS_PERCENT}%`,
  ctaLabel: 'Grab This Deal',
  addedLabel: 'Added to Tray',
  secondaryCtaLabel: 'Explore Karahi Menu',
  image: karahiBannerImg,
  width: 720,
  height: 538,
  alt: 'Sizzling iron-wok Chicken Karahi garnished with julienned ginger and fresh green chilies at Pearl Oasis',
};

export const DEAL_CATEGORIES = [
  { id: 'all', label: 'All Deals & Combos' },
  { id: 'savings', label: 'Portion Savings' },
  { id: 'platters', label: 'BBQ Platters' },
  { id: 'wok-combos', label: 'Wok & Rice Combos' },
];

export const DEALS_CATALOG = [
  {
    id: 'deal-full-chicken-karahi',
    filterGroup: 'savings',
    kicker: `Portion Value · Save Rs. ${KARAHI_SAVINGS_AMOUNT.toLocaleString()} (${KARAHI_SAVINGS_PERCENT}%)`,
    title: 'Full Chicken Karahi',
    description:
      'Cooked fresh to order with ripe vine tomatoes, crushed black pepper, and julienned ginger. Save Rs. 290 compared to two Half orders.',
    menuItemId: 'karahi-chicken',
    menuMatchName: 'Chicken Karahi',
    category: 'Pakistani Karahi',
    variation: 'Full',
    portion: 'Serves 3–4',
    dealPrice: FULL_KARAHI_PRICE,
    formattedDealPrice: `Rs. ${FULL_KARAHI_PRICE.toLocaleString()}`,
    originalPrice: TWO_HALVES_KARAHI_PRICE,
    formattedOriginalPrice: `Rs. ${TWO_HALVES_KARAHI_PRICE.toLocaleString()}`,
    savingsLabel: `Save ${KARAHI_SAVINGS_PERCENT}% vs 2 Half orders`,
    image: karahiBannerImg,
    width: 720,
    height: 538,
    alt: 'Sizzling Chicken Karahi cooked fresh in an iron wok at Pearl Oasis',
    ctaLabel: 'Order Now',
  },
  {
    id: 'deal-full-chicken-handi',
    filterGroup: 'savings',
    kicker: `Portion Value · Save Rs. ${HANDI_SAVINGS_AMOUNT.toLocaleString()} (${HANDI_SAVINGS_PERCENT}%)`,
    title: 'Full Chicken Handi',
    description:
      'Boneless chicken chunks slow-simmered in a traditional earthen clay pot with tomato butter glaze. Save Rs. 350 compared to two Half orders.',
    menuItemId: 'handi-chicken',
    menuMatchName: 'Chicken Handi',
    category: 'Traditional Handi',
    variation: 'Full',
    portion: 'Serves 3–4',
    dealPrice: FULL_HANDI_PRICE,
    formattedDealPrice: `Rs. ${FULL_HANDI_PRICE.toLocaleString()}`,
    originalPrice: TWO_HALVES_HANDI_PRICE,
    formattedOriginalPrice: `Rs. ${TWO_HALVES_HANDI_PRICE.toLocaleString()}`,
    savingsLabel: `Save ${HANDI_SAVINGS_PERCENT}% vs 2 Half orders`,
    image: chickenHandiImg,
    width: 720,
    height: 540,
    alt: 'Traditional clay-pot boneless Chicken Handi served hot at Pearl Oasis',
    ctaLabel: 'Order Now',
  },
  {
    id: 'deal-boneless-fish-1kg',
    filterGroup: 'savings',
    kicker: `Portion Value · Save Rs. ${FISH_SAVINGS_AMOUNT.toLocaleString()} (${FISH_SAVINGS_PERCENT}%)`,
    title: 'Boneless Fish (1 kg)',
    description:
      'Fresh boneless river fish fillets seasoned with carom seeds and lemon. Save Rs. 400 compared to ordering two Half kg portions.',
    menuItemId: 'bbq-boneless-fish',
    menuMatchName: 'Boneless Fish',
    category: 'Traditional BBQ',
    variation: '1 kg',
    portion: '1 kg · Serves 3–4',
    dealPrice: FULL_FISH_PRICE,
    formattedDealPrice: `Rs. ${FULL_FISH_PRICE.toLocaleString()}`,
    originalPrice: TWO_HALVES_FISH_PRICE,
    formattedOriginalPrice: `Rs. ${TWO_HALVES_FISH_PRICE.toLocaleString()}`,
    savingsLabel: `Save ${FISH_SAVINGS_PERCENT}% vs two ½ kg orders`,
    image: bonelessFish1KgImg,
    width: 720,
    height: 540,
    alt: 'Seasoned boneless river fish platter grilled fresh at Pearl Oasis',
    ctaLabel: 'Order Now',
  },
  {
    id: 'combo-oasis-bbq-platter',
    filterGroup: 'platters',
    kicker: 'Complete BBQ Combo · Serves 2 Persons',
    title: 'Oasis BBQ Platter',
    description:
      'Includes 4 Chicken Boti, 4 Chicken Malai Boti, 2 Chicken Reshmi Kabab, 1 Chicken Tikka Piece, Special Pulao & 1 Ltr Drink.',
    menuItemId: 'platter-oasis',
    menuMatchName: 'Oasis BBQ Platter (2 Persons)',
    category: 'BBQ Platters',
    variation: null,
    portion: 'Serves 2 Persons',
    dealPrice: 2400,
    formattedDealPrice: 'Rs. 2,400',
    originalPrice: null,
    formattedOriginalPrice: null,
    savingsLabel: 'Includes Pulao & 1L Drink',
    image: oasisBbqPlatter2PersonsImg,
    width: 720,
    height: 540,
    alt: 'Oasis BBQ Platter for two served with special pulao and drink',
    ctaLabel: 'Order Now',
  },
  {
    id: 'combo-shahi-platter',
    filterGroup: 'platters',
    kicker: 'Family Sharing Combo · Serves 3–4 Persons',
    title: 'Shahi Platter',
    description:
      'Includes 6 Chicken Boti, 6 Chicken Malai Boti, 2 Pcs Chicken Tikka, 4 Chicken Reshmi Kabab, 6 Batair, Special Pulao & 1.5 Ltr Drink.',
    menuItemId: 'platter-shahi',
    menuMatchName: 'Shahi Platter (3 to 4 Persons)',
    category: 'BBQ Platters',
    variation: null,
    portion: 'Serves 3 to 4 Persons',
    dealPrice: 5200,
    formattedDealPrice: 'Rs. 5,200',
    originalPrice: null,
    formattedOriginalPrice: null,
    savingsLabel: 'Includes Pulao & 1.5L Drink',
    image: oasisBbqPlatter3To4PersonsImg,
    width: 720,
    height: 540,
    alt: 'Shahi BBQ Platter for 3 to 4 persons with grilled meats, batair, and pulao',
    ctaLabel: 'Order Now',
  },
  {
    id: 'combo-shah-jahan-platter',
    filterGroup: 'platters',
    kicker: 'Grand Group Feast · Serves 5–6 Persons',
    title: 'Shah Jahan Platter',
    description:
      'Includes 8 Chicken Boti, 8 Chicken Malai Boti, 3 Pcs Chicken Tikka, 6 Chicken Kabab, 8 Batair, Special Pulao & 1.5 Ltr Drink.',
    menuItemId: 'platter-shah-jahan',
    menuMatchName: 'Shah Jahan Platter (5 to 6 Persons)',
    category: 'BBQ Platters',
    variation: null,
    portion: 'Serves 5 to 6 Persons',
    dealPrice: 7200,
    formattedDealPrice: 'Rs. 7,200',
    originalPrice: null,
    formattedOriginalPrice: null,
    savingsLabel: 'Includes Pulao & 1.5L Drink',
    image: oasisBbqPlatter5To6PersonsImg,
    width: 720,
    height: 540,
    alt: 'Shah Jahan grand BBQ platter for 5 to 6 persons at Pearl Oasis',
    ctaLabel: 'Order Now',
  },
  {
    id: 'combo-manchurian-rice',
    filterGroup: 'wok-combos',
    kicker: 'Wok Meal Combo · Single Serving',
    title: 'Chicken Manchurian with Rice',
    description:
      'Crispy chicken cubes tossed in ginger-garlic and mild chili glaze, served alongside freshly steamed egg fried rice.',
    menuItemId: 'chinese-manchurian',
    menuMatchName: 'Chicken Manchurian with Rice (Single)',
    category: 'Chinese Cuisine',
    variation: null,
    portion: 'Single Serving with Rice',
    dealPrice: 1250,
    formattedDealPrice: 'Rs. 1,250',
    originalPrice: null,
    formattedOriginalPrice: null,
    savingsLabel: 'Served with Egg Fried Rice',
    image: chickenManchurianImg,
    width: 720,
    height: 540,
    alt: 'Chicken Manchurian served alongside wok-tossed egg fried rice',
    ctaLabel: 'Order Now',
  },
  {
    id: 'combo-shashlik-rice',
    filterGroup: 'wok-combos',
    kicker: 'Wok Meal Combo · Single Serving',
    title: 'Chicken Shashlik with Rice',
    description:
      'Tender chicken cuts tossed with sweet bell peppers and onions in tangy tomato glaze, paired with fragrant egg fried rice.',
    menuItemId: 'chinese-shashlik',
    menuMatchName: 'Chicken Shashlik with Rice (Single)',
    category: 'Chinese Cuisine',
    variation: null,
    portion: 'Single Serving with Rice',
    dealPrice: 1250,
    formattedDealPrice: 'Rs. 1,250',
    originalPrice: null,
    formattedOriginalPrice: null,
    savingsLabel: 'Served with Egg Fried Rice',
    image: chickenShashlikImg,
    width: 720,
    height: 540,
    alt: 'Chicken Shashlik platter paired with aromatic egg fried rice at Pearl Oasis',
    ctaLabel: 'Order Now',
  },
];
