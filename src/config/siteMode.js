export const SITE_MODES = {
  recruiter: 'recruiter',
  freelance: 'freelance',
};

// What visitors read: the career side is about me, the client side is about them
export const MODE_LABELS = {
  recruiter: 'my story',
  freelance: 'your idea',
};

export function getDefaultSiteMode() {
  return process.env.NEXT_PUBLIC_DEFAULT_MODE === 'freelance'
    ? SITE_MODES.freelance
    : SITE_MODES.recruiter;
}

export const MODE_ASSETS = {
  recruiter: {
    favicon: '/favicon-recruiter.ico',
    appleTouchIcon: '/logo192-recruiter.png',
    themeColor: '#00abf0',
    primaryColor: '#00abf0',
    // Each mode is its own deploy (NEXT_PUBLIC_DEFAULT_MODE): its address, and the one official home of its own pages
    siteUrl: 'https://muditgarg48.github.io',
  },
  freelance: {
    favicon: '/favicon-freelance.ico',
    appleTouchIcon: '/logo192-freelance.png',
    themeColor: '#00679a',
    primaryColor: '#00679a',
    siteUrl: 'https://muditgarg48.vercel.app',
  },
};

// This deploy's own address
export const SITE_URL = MODE_ASSETS[getDefaultSiteMode()].siteUrl;
