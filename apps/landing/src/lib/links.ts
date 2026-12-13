/** Where each app lives. Set per deployment; a missing one hides its button. */
const clean = (v: string | undefined) => {
    const t = v?.trim().replace(/\/+$/, '');
    if (!t) return null;
    // An address set without "https://" ("cortexedtech.vercel.app") is not a URL and broke the build
    return /^https?:\/\//i.test(t) ? t : `https://${t}`;
};

export const LEXICA_URL = clean(process.env.NEXT_PUBLIC_LEXICA_URL) ?? 'https://cortex-lexica.vercel.app';
export const TEACH_URL = clean(process.env.NEXT_PUBLIC_TEACH_URL);
export const ORATIO_URL = clean(process.env.NEXT_PUBLIC_ORATIO_URL);
/** The pilot's email address, when set. */
export const CONTACT_MAILTO = process.env.NEXT_PUBLIC_CONTACT_EMAIL ? `mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL}?subject=Thí%20điểm%20Cortex` : null;
/** Where "thí điểm" buttons go: the pilot page, which holds the email. */
export const CONTACT = '/thi-diem';
/** Public address of the site, for the sitemap and share cards. */
export const SITE_URL = clean(process.env.NEXT_PUBLIC_SITE_URL) ?? 'https://cortex-landing.vercel.app';
/** First beta group: how many places and until when sign-ups are open (shown on /beta when set). */
export const BETA_SLOTS = process.env.NEXT_PUBLIC_BETA_SLOTS?.trim() || null;
export const BETA_DEADLINE = process.env.NEXT_PUBLIC_BETA_DEADLINE?.trim() || null;
/** Lexica Blend's Chrome Web Store page. */
export const BLEND_URL = clean(process.env.NEXT_PUBLIC_BLEND_URL) ?? 'https://chromewebstore.google.com/detail/lexica-blend/pbloimbdfflgmdcobebncbdohbfjpada';
