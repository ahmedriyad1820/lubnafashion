import express from 'express';
import SiteMedia from '../models/SiteMedia.js';
import { isMongoConnected } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';
import { cacheResponse, invalidateCache } from '../middleware/cache.js';

const router = express.Router();

const DEFAULT_HERO_SLIDES = [
  {
    id: 1,
    tag: '45% off - sale is live',
    title: 'Elevate Your Style: Discover the Latest Trends',
    description: 'Discover the latest trends in festive dresses, timeless modest abayas, and couture collections designed to elevate your style.',
    bgImage: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1600&h=900&q=75',
    thumbImage: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=260&q=75',
    category: 'Modest Dresses',
    bgPosition: 'center center',
  },
  {
    id: 2,
    tag: 'Haute Couture 2026',
    title: 'Royal Silk Abayas & Flowing Silhouettes',
    description: 'Bespoke tailoring with hand-embroidered cuffs, organic mulberry silk textures, and effortlessly graceful draping.',
    bgImage: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1600&h=900&q=75',
    thumbImage: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=260&q=75',
    category: 'Abayas',
    bgPosition: 'center center',
  },
  {
    id: 3,
    tag: 'Exclusive Evening Glamour',
    title: 'Lustrous Satin Gowns & Occasion Elegance',
    description: 'Floor-length modest silhouettes featuring refined pleats, mandarin collars, and luminous emerald tones for galas & Eid.',
    bgImage: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1600&h=900&q=75',
    thumbImage: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=260&q=75',
    category: 'Occasion Wear',
    bgPosition: 'center center',
  },
  {
    id: 4,
    tag: 'Artisanal Hijabs & Accents',
    title: 'Pure Modal Silk & Snag-Free Magnetic Pins',
    description: 'Ultra-soft, breathable drape with subtle sheen and gold-plated neodymium fasteners designed to protect delicate silks.',
    bgImage: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&h=900&q=75',
    thumbImage: 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=260&q=75',
    category: 'Scarves & Hijabs',
    bgPosition: 'center center',
  },
];

const DEFAULT_CATEGORY_IMAGES = {
  women: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=700&q=75',
  men: 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=650&q=75',
  kids: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=650&q=75',
  accessories: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=650&q=75',
};

const DEFAULT_NEWSLETTER_IMAGE = '';
const DEFAULT_ANNOUNCEMENT = 'Eid & Spring Collection — Complimentary Nationwide Express Delivery Across Bangladesh on Orders over BDT 1,500';

// In-memory fallback
let inMemoryMedia = {
  heroSlides: [...DEFAULT_HERO_SLIDES],
  categoryImages: { ...DEFAULT_CATEGORY_IMAGES },
  newsletterImage: DEFAULT_NEWSLETTER_IMAGE,
  announcementText: DEFAULT_ANNOUNCEMENT,
};

// GET current media config
router.get('/', cacheResponse({ namespace: 'media', ttlSeconds: 120, browserMaxAge: 60 }), async (req, res) => {
  try {
    if (isMongoConnected) {
      let doc = await SiteMedia.findOne({ key: 'default_media' });
      if (!doc) {
        doc = await SiteMedia.create({
          key: 'default_media',
          heroSlides: DEFAULT_HERO_SLIDES,
          categoryImages: DEFAULT_CATEGORY_IMAGES,
          newsletterImage: DEFAULT_NEWSLETTER_IMAGE,
          announcementText: DEFAULT_ANNOUNCEMENT,
        });
      }
      return res.json({ success: true, source: 'mongodb', data: doc });
    }

    return res.json({ success: true, source: 'memory_fallback', data: inMemoryMedia });
  } catch (error) {
    console.error('Error fetching site media:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT update site media
router.put('/', requireAdmin, async (req, res) => {
  const { heroSlides, categoryImages, newsletterImage, announcementText } = req.body;

  try {
    invalidateCache('media');
    const updateData = {};
    if (heroSlides) updateData.heroSlides = heroSlides;
    if (categoryImages) updateData.categoryImages = categoryImages;
    if (newsletterImage !== undefined) updateData.newsletterImage = newsletterImage;
    if (announcementText !== undefined) updateData.announcementText = announcementText;

    if (isMongoConnected) {
      const updated = await SiteMedia.findOneAndUpdate(
        { key: 'default_media' },
        { $set: updateData },
        { new: true, upsert: true }
      );
      return res.json({ success: true, source: 'mongodb', message: 'Media settings updated in database', data: updated });
    }

    inMemoryMedia = {
      ...inMemoryMedia,
      ...updateData,
    };

    return res.json({
      success: true,
      source: 'memory_fallback',
      message: 'Media settings updated in active session',
      data: inMemoryMedia,
    });
  } catch (error) {
    console.error('Error updating site media:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// POST reset to factory defaults
router.post('/reset', requireAdmin, async (req, res) => {
  try {
    invalidateCache('media');
    const defaultData = {
      heroSlides: DEFAULT_HERO_SLIDES,
      categoryImages: DEFAULT_CATEGORY_IMAGES,
      newsletterImage: DEFAULT_NEWSLETTER_IMAGE,
      announcementText: DEFAULT_ANNOUNCEMENT,
    };

    if (isMongoConnected) {
      const resetDoc = await SiteMedia.findOneAndUpdate(
        { key: 'default_media' },
        { $set: defaultData },
        { new: true, upsert: true }
      );
      return res.json({ success: true, source: 'mongodb', message: 'Restored factory default imagery', data: resetDoc });
    }

    inMemoryMedia = { ...defaultData };
    return res.json({
      success: true,
      source: 'memory_fallback',
      message: 'Restored factory default imagery',
      data: inMemoryMedia,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
