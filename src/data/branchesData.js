/**
 * Pearl Oasis Restaurant — Branch Directory & Persistence Helpers
 *
 * Defines all three Pearl Oasis branches in exact presentation order along with
 * optimized WebP + original JPEG assets and safe browser storage persistence.
 */

import b1Jpg from '../assets/images/pearl-oasis-b1.jpg';
import b2Jpg from '../assets/images/pearl-oasis-b2.jpg';
import b3Jpg from '../assets/images/pearl-oasis-b3.jpg';

import b1Webp from '../assets/images/opt/pearl-oasis-b1.webp';
import b2Webp from '../assets/images/opt/pearl-oasis-b2.webp';
import b3Webp from '../assets/images/opt/pearl-oasis-b3.webp';

import b1Webp540 from '../assets/images/opt/pearl-oasis-b1-540.webp';
import b2Webp540 from '../assets/images/opt/pearl-oasis-b2-540.webp';
import b3Webp540 from '../assets/images/opt/pearl-oasis-b3-540.webp';

export const BRANCH_STORAGE_KEY = 'pearl_oasis_selected_branch';

export const BRANCHES = [
  {
    id: 'kohat-city-centre',
    orderNumber: '01',
    buttonLabel: 'Continue with Kohat City Centre Branch',
    name: 'Kohat City Centre Branch',
    shortName: 'Kohat City Centre',
    city: 'Kohat',
    region: 'Khyber Pakhtunkhwa',
    postalCode: '26000',
    address: 'Kohat City Centre, near KDA Gate No. 1, Kohat, Pakistan',
    phone: '+92 332 7515538',
    whatsapp: '+923327515538',
    image: b1Jpg,
    imageWebp: b1Webp,
    imageWebp540: b1Webp540,
    width: 896,
    height: 1200,
    alt: 'Pearl Oasis Kohat City Centre Branch entrance with illuminated wall sign and velvet red stanchions',
  },
  {
    id: 'kohat-cantonment',
    orderNumber: '02',
    buttonLabel: 'Continue with Kohat Cantonment Branch',
    name: 'Kohat Cantonment Branch',
    shortName: 'Kohat Cantonment',
    city: 'Kohat',
    region: 'Khyber Pakhtunkhwa',
    postalCode: '26000',
    address: 'Al-Falah Plaza Extension (near Broadway Bakery / CSD), Kohat Cantonment, Pakistan',
    phone: '+92 332 5230006',
    whatsapp: '+923325230006',
    image: b2Jpg,
    imageWebp: b2Webp,
    imageWebp540: b2Webp540,
    width: 896,
    height: 1200,
    alt: 'Pearl Oasis Kohat Cantonment Branch glass entrance featuring backlit golden circular crest',
  },
  {
    id: 'satellite-town-rawalpindi',
    orderNumber: '03',
    buttonLabel: 'Continue with Satellite Town Rawalpindi Branch',
    name: 'Satellite Town Rawalpindi Branch',
    shortName: 'Satellite Town, Rawalpindi',
    city: 'Rawalpindi',
    region: 'Punjab',
    postalCode: '46300',
    address: 'Satellite Town, Rawalpindi, Pakistan',
    phone: '+92 332 7515538',
    whatsapp: '+923327515538',
    image: b3Jpg,
    imageWebp: b3Webp,
    imageWebp540: b3Webp540,
    width: 896,
    height: 1200,
    alt: 'Pearl Oasis Satellite Town Rawalpindi Branch evening exterior with illuminated golden signage',
  },
];

export const DEFAULT_BRANCH = BRANCHES[0];

export function getBranchById(branchId) {
  if (!branchId) return DEFAULT_BRANCH;
  return BRANCHES.find((branch) => branch.id === branchId) || DEFAULT_BRANCH;
}

export function readStoredBranchId() {
  if (typeof window === 'undefined') return null;
  try {
    const sessionVal = window.sessionStorage?.getItem(BRANCH_STORAGE_KEY);
    if (sessionVal && BRANCHES.some((b) => b.id === sessionVal)) {
      return sessionVal;
    }
    const localVal = window.localStorage?.getItem(BRANCH_STORAGE_KEY);
    if (localVal && BRANCHES.some((b) => b.id === localVal)) {
      return localVal;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return null;
}

export function persistSelectedBranchId(branchId) {
  if (typeof window === 'undefined' || !branchId) return;
  try {
    window.sessionStorage?.setItem(BRANCH_STORAGE_KEY, branchId);
    window.localStorage?.setItem(BRANCH_STORAGE_KEY, branchId);
  } catch {
    // Ignore storage access errors in restricted environments
  }
}
