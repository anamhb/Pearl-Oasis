/**
 * Pearl Oasis — Priority Background Image Preloader & Bitmap Decoder
 *
 * Keeps Hero LCP completely uncontested first, then pre-fetches and decodes
 * all section images in exact top-to-bottom scroll order so every image paints
 * immediately the moment the user scrolls to any section across the website.
 */

import entranceThumbImg from '../assets/images/opt/hero-entrance-thumb.webp';
import diningHallHeroImg from '../assets/images/opt/hero-second.webp';
import diningHallThumbImg from '../assets/images/opt/hero-second-thumb.webp';
import rooftopHeroImg from '../assets/images/opt/hero-third.webp';
import rooftopThumbImg from '../assets/images/opt/hero-third-thumb.webp';
import logoTextImg from '../assets/images/opt/logo-text.webp';

// Our Story + Malai Boti Flight
import ourStoryEntranceImg from '../assets/images/opt/pearl-oasis-entrance.webp';
import malaiBotiImg from '../assets/images/opt/malai-boti-float.webp';

// Signature Dishes
import friedRiceImg from '../assets/images/opt/sig-fried-rice.webp';
import chowMeinImg from '../assets/images/opt/sig-chowmen.webp';
import pastaImg from '../assets/images/opt/sig-pasta.webp';
import wrapImg from '../assets/images/opt/sig-wrap.webp';
import soupImg from '../assets/images/opt/sig-chicken-soup.webp';

// Experience Section & Moments Gallery
import feastImg from '../assets/images/opt/hero-oasis-feast.webp';
import diningHallImg from '../assets/images/opt/second-section.webp';
import interiorImg from '../assets/images/opt/warm-modern-interior.webp';
import card1Img from '../assets/images/opt/newcard1.webp';
import card2Img from '../assets/images/opt/card2.webp';
import card3Img from '../assets/images/opt/card3.webp';
import card4Img from '../assets/images/opt/card4.webp';
import card5Img from '../assets/images/opt/card5.webp';
import card6Img from '../assets/images/opt/card6.webp';
import card7Img from '../assets/images/opt/card7.webp';

// Deals & Promotional Banner
import dealKarahiBannerImg from '../assets/images/opt/dish-mutton-karahi.webp';

// CEO Vision
import ceoImg from '../assets/images/opt/ceo-portrait.webp';

// Location & Service Hours
import deliveryRiderImg from '../assets/images/opt/new-delivery.webp';
import shopIconImg from '../assets/images/opt/shop3d.webp';
import foodIconImg from '../assets/images/opt/pfood3d.webp';
import mapIconImg from '../assets/images/opt/map3d.webp';
import homeIconImg from '../assets/images/opt/home3d.webp';
import starIconImg from '../assets/images/opt/star3d.webp';

// Persistent cache of decoded Image instances so browser memory keeps bitmaps hot
const decodedImageCache = new Map();
const inflightImageCache = new Map();

export const LANDING_ORDERED_IMAGES = [
  // 1. Hero secondary slides & thumbs
  logoTextImg,
  entranceThumbImg,
  diningHallThumbImg,
  rooftopThumbImg,
  diningHallHeroImg,
  rooftopHeroImg,
  // 2. Our Story & Malai Boti flight
  ourStoryEntranceImg,
  malaiBotiImg,
  // 3. Signature Dishes
  friedRiceImg,
  chowMeinImg,
  pastaImg,
  wrapImg,
  soupImg,
  // 4. Experience & Moments Gallery
  feastImg,
  diningHallImg,
  interiorImg,
  card1Img,
  card2Img,
  card3Img,
  card4Img,
  card5Img,
  card6Img,
  card7Img,
  // 5. Deals & Promotional Banner
  dealKarahiBannerImg,
  // 6. CEO Vision
  ceoImg,
  // 6. Location & Service Hours
  deliveryRiderImg,
  shopIconImg,
  foodIconImg,
  mapIconImg,
  homeIconImg,
  starIconImg,
];

export function preloadSingleImage(url) {
  if (typeof window === 'undefined' || !url) {
    return Promise.resolve();
  }
  if (decodedImageCache.has(url)) {
    return Promise.resolve();
  }
  if (inflightImageCache.has(url)) {
    return inflightImageCache.get(url);
  }

  const promise = new Promise((resolve) => {
    const img = new window.Image();
    img.decoding = 'async';

    const finalize = () => {
      decodedImageCache.set(url, img);
      inflightImageCache.delete(url);
      resolve();
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finalize, finalize);
      } else {
        finalize();
      }
    };

    img.onerror = () => {
      inflightImageCache.delete(url);
      resolve();
    };

    img.src = url;

    if (img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === 'function') {
        img.decode().then(finalize, finalize);
      } else {
        finalize();
      }
    }
  });

  inflightImageCache.set(url, promise);
  return promise;
}

export function preloadImageQueue(urls, { concurrency = 6 } = {}) {
  if (typeof window === 'undefined' || !Array.isArray(urls) || urls.length === 0) {
    return Promise.resolve();
  }

  const uniqueUrls = [];
  const seen = new Set();
  for (const url of urls) {
    if (url && !seen.has(url) && !decodedImageCache.has(url)) {
      seen.add(url);
      uniqueUrls.push(url);
    }
  }

  if (uniqueUrls.length === 0) {
    return Promise.resolve();
  }

  let cursor = 0;
  const workerCount = Math.min(concurrency, uniqueUrls.length);
  const workers = [];

  for (let i = 0; i < workerCount; i += 1) {
    workers.push(
      (async () => {
        while (cursor < uniqueUrls.length) {
          const nextUrl = uniqueUrls[cursor];
          cursor += 1;
          await preloadSingleImage(nextUrl);
        }
      })()
    );
  }

  return Promise.all(workers).then(() => undefined);
}

let landingPreloadPromise = null;

/**
 * Preloads & decodes every landing-page section image in strict top-to-bottom
 * order so each section paints immediately upon arrival.
 */
export function preloadLandingImages() {
  if (typeof window === 'undefined') return Promise.resolve();
  if (!landingPreloadPromise) {
    landingPreloadPromise = preloadImageQueue(LANDING_ORDERED_IMAGES, { concurrency: 6 });
  }
  return landingPreloadPromise;
}

let allMenuPreloadStarted = false;

/**
 * Preloads & decodes the Full Menu images in top-to-bottom category order.
 * Resolves as soon as the top `priorityCount` images are ready so the page
 * transition loader can dismiss immediately while remaining categories warm seamlessly.
 */
export async function preloadMenuImages(priorityCount = 18) {
  if (typeof window === 'undefined') return;

  try {
    const { FULL_MENU_DATA } = await import('../data/pearlOasisFullMenu.js');
    const orderedUrls = [];
    const seen = new Set();

    for (const category of FULL_MENU_DATA) {
      if (!category || !Array.isArray(category.items)) continue;
      for (const item of category.items) {
        if (item?.image && !seen.has(item.image)) {
          seen.add(item.image);
          orderedUrls.push(item.image);
        }
      }
    }

    const topBatch = orderedUrls.slice(0, priorityCount);
    const remainingBatch = orderedUrls.slice(priorityCount);

    await preloadImageQueue(topBatch, { concurrency: 6 });

    if (!allMenuPreloadStarted && remainingBatch.length > 0) {
      allMenuPreloadStarted = true;
      preloadImageQueue(remainingBatch, { concurrency: 6 });
    }
  } catch {
    // Graceful no-op if dynamic menu chunk fails
  }
}
