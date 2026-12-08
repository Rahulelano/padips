/** Small shared helpers. */
export const slugify = (s = '') =>
  String(s)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);

/** Returns a slug not used by another document in `Model` (ignores `exceptId`). */
export async function uniqueSlug(Model, base, exceptId) {
  const root = slugify(base) || 'item';
  let slug = root;
  for (let n = 2; ; n++) {
    const clash = await Model.findOne({ slug, ...(exceptId ? { _id: { $ne: exceptId } } : {}) }).select('_id').lean();
    if (!clash) return slug;
    slug = `${root}-${n}`;
  }
}

export const readMinutes = (markdown = '') => Math.max(1, Math.round(String(markdown).split(/\s+/).filter(Boolean).length / 200));

/** Wraps async route handlers so thrown errors reach the error middleware. */
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** Keep only the listed keys of an object (defensive against mass-assignment). */
export const pick = (obj = {}, keys) => Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));

export const toList = (v) => (Array.isArray(v) ? v : String(v ?? '').split(',')).map((s) => String(s).trim()).filter(Boolean);
