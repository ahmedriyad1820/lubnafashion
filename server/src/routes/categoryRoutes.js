import express from 'express';
import Category from '../models/Category.js';
import { isMongoConnected } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';
import { cacheResponse, invalidateCache } from '../middleware/cache.js';

const router = express.Router();

export const INITIAL_CATEGORIES = [
  {
    id: 'women',
    name: "For Women's",
    shortName: 'Women',
    itemEstimate: '2500+ Items',
    defaultCount: 8,
    subcategories: [
      { name: 'Royal Abayas', matchKey: 'Royal Abayas', legacyMatch: 'abayas', defaultCount: 3 },
      { name: 'Modest Dresses', matchKey: 'Modest Dresses', legacyMatch: 'modest dresses', defaultCount: 1 },
      { name: 'Occasion Wear & Gowns', matchKey: 'Occasion Wear & Gowns', legacyMatch: 'occasion wear', defaultCount: 1 },
      { name: 'Silk Scarves & Hijabs', matchKey: 'Silk Scarves & Hijabs', legacyMatch: 'scarves & hijabs', defaultCount: 2 },
      { name: 'Blazers & Capes', matchKey: 'Blazers & Capes', legacyMatch: 'abayas', defaultCount: 1 },
      { name: 'Festive Kaftans', matchKey: 'Festive Kaftans', legacyMatch: 'occasion wear', defaultCount: 1 },
    ],
  },
  {
    id: 'men',
    name: "For Men's",
    shortName: 'Men',
    itemEstimate: '1500+ Items',
    defaultCount: 4,
    subcategories: [
      { name: 'Bespoke Blazers', matchKey: 'Bespoke Blazers', defaultCount: 1 },
      { name: 'Tailored Shirts & Kurtas', matchKey: 'Tailored Shirts & Kurtas', defaultCount: 1 },
      { name: 'Jackets & Coats', matchKey: 'Jackets & Coats', defaultCount: 1 },
      { name: 'Casual & Formalwear', matchKey: 'Casual & Formalwear', defaultCount: 1 },
    ],
  },
  {
    id: 'kids',
    name: 'For Kids',
    shortName: 'Kids',
    itemEstimate: '1200+ Items',
    defaultCount: 4,
    subcategories: [
      { name: 'Little Princess Dresses', matchKey: 'Little Princess Dresses', defaultCount: 1 },
      { name: 'Festive Kurtas & Sets', matchKey: 'Festive Kurtas & Sets', defaultCount: 1 },
      { name: 'Junior Modest Wear', matchKey: 'Junior Modest Wear', defaultCount: 1 },
      { name: 'Baby & Toddler Outfits', matchKey: 'Baby & Toddler Outfits', defaultCount: 1 },
    ],
  },
  {
    id: 'accessories',
    name: 'Accessories',
    shortName: 'Accessories',
    itemEstimate: '800+ Items',
    defaultCount: 4,
    subcategories: [
      { name: 'Luxury Handbags', matchKey: 'Luxury Handbags', defaultCount: 1 },
      { name: 'Magnetic Hijab Pins', matchKey: 'Magnetic Hijab Pins', defaultCount: 1 },
      { name: 'Designer Sunglasses', matchKey: 'Designer Sunglasses', defaultCount: 1 },
      { name: 'Fine Jewelry & Watches', matchKey: 'Fine Jewelry & Watches', defaultCount: 1 },
    ],
  },
];

// In-memory fallback clone
let inMemoryCategories = JSON.parse(JSON.stringify(INITIAL_CATEGORIES));

/**
 * GET /api/categories
 * Returns all categories with their subcategories.
 * Auto-seeds with initial categories if MongoDB collection is empty.
 */
router.get('/', cacheResponse({ namespace: 'categories', ttlSeconds: 120, browserMaxAge: 60 }), async (req, res) => {
  try {
    if (isMongoConnected) {
      let categories = await Category.find().sort({ createdAt: 1 });
      if (!categories || categories.length === 0) {
        // Auto-seed initial categories
        await Category.insertMany(INITIAL_CATEGORIES);
        categories = await Category.find().sort({ createdAt: 1 });
      }
      return res.json({
        success: true,
        source: 'mongodb',
        count: categories.length,
        data: categories,
      });
    }

    return res.json({
      success: true,
      source: 'memory_fallback',
      count: inMemoryCategories.length,
      data: inMemoryCategories,
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/categories
 * Create a new top-level category
 */
router.post('/', requireAdmin, async (req, res) => {
  const { name, shortName, itemEstimate, subcategories = [] } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, message: 'Category name is required' });
  }

  const trimmedName = name.trim();
  const trimmedShort = (shortName || trimmedName).trim();
  const slug = trimmedShort.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const formattedSubs = (Array.isArray(subcategories) ? subcategories : []).map(sub => {
    const sName = typeof sub === 'string' ? sub.trim() : (sub.name || '').trim();
    return {
      name: sName,
      matchKey: sName,
      legacyMatch: '',
      defaultCount: 0,
    };
  }).filter(s => Boolean(s.name));

  const newCategory = {
    id: slug || `cat-${Date.now()}`,
    name: trimmedName,
    shortName: trimmedShort,
    itemEstimate: (itemEstimate || '50+ Items').trim(),
    defaultCount: 0,
    subcategories: formattedSubs,
  };

  try {
    invalidateCache('categories');
    if (isMongoConnected) {
      // Check duplicate
      const existing = await Category.findOne({
        $or: [{ name: new RegExp(`^${trimmedName}$`, 'i') }, { id: newCategory.id }]
      });
      if (existing) {
        return res.status(400).json({ success: false, message: `Category "${trimmedName}" already exists` });
      }

      const created = await Category.create(newCategory);
      return res.status(201).json({
        success: true,
        source: 'mongodb',
        message: `Category "${trimmedName}" created successfully`,
        data: created,
      });
    }

    // In-memory duplicate check
    const existsInMemory = inMemoryCategories.some(
      c => c.name.toLowerCase() === trimmedName.toLowerCase() || c.id === newCategory.id
    );
    if (existsInMemory) {
      return res.status(400).json({ success: false, message: `Category "${trimmedName}" already exists` });
    }

    inMemoryCategories.push(newCategory);
    return res.status(201).json({
      success: true,
      source: 'memory_fallback',
      message: `Category "${trimmedName}" created successfully in session`,
      data: newCategory,
    });
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * PUT /api/categories/:id
 * Update category details
 */
router.put('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { name, shortName, itemEstimate, subcategories } = req.body;

  try {
    invalidateCache('categories');
    const updateData = {};
    if (name) updateData.name = name.trim();
    if (shortName) updateData.shortName = shortName.trim();
    if (itemEstimate) updateData.itemEstimate = itemEstimate.trim();
    if (Array.isArray(subcategories)) updateData.subcategories = subcategories;

    if (isMongoConnected) {
      const updated = await Category.findOneAndUpdate(
        { $or: [{ id: id }, { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }] },
        { $set: updateData },
        { new: true }
      );
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Category not found' });
      }
      return res.json({ success: true, source: 'mongodb', data: updated });
    }

    const idx = inMemoryCategories.findIndex(c => c.id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    inMemoryCategories[idx] = { ...inMemoryCategories[idx], ...updateData };
    return res.json({ success: true, source: 'memory_fallback', data: inMemoryCategories[idx] });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * DELETE /api/categories/:id
 * Delete an entire category
 */
router.delete('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    invalidateCache('categories');
    if (isMongoConnected) {
      const deleted = await Category.findOneAndDelete({
        $or: [{ id: id }, { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }]
      });
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Category not found' });
      }
      return res.json({ success: true, source: 'mongodb', message: `Category "${deleted.name}" deleted successfully` });
    }

    const initialLen = inMemoryCategories.length;
    inMemoryCategories = inMemoryCategories.filter(c => c.id !== id);
    if (inMemoryCategories.length === initialLen) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    return res.json({ success: true, source: 'memory_fallback', message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/categories/:id/subcategories
 * Add a subcategory to a category
 */
router.post('/:id/subcategories', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { name, matchKey } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, message: 'Subcategory name is required' });
  }

  const subName = name.trim();
  const newSub = {
    name: subName,
    matchKey: (matchKey || subName).trim(),
    legacyMatch: '',
    defaultCount: 0,
  };

  try {
    invalidateCache('categories');
    if (isMongoConnected) {
      const category = await Category.findOne({
        $or: [{ id: id }, { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }]
      });

      if (!category) {
        return res.status(404).json({ success: false, message: 'Parent category not found' });
      }

      // Check if subcategory already exists in this category
      const subExists = category.subcategories.some(
        s => s.name.toLowerCase() === subName.toLowerCase()
      );
      if (subExists) {
        return res.status(400).json({ success: false, message: `Subcategory "${subName}" already exists in ${category.name}` });
      }

      category.subcategories.push(newSub);
      await category.save();

      return res.status(201).json({
        success: true,
        source: 'mongodb',
        message: `Subcategory "${subName}" added to ${category.name}`,
        data: category,
      });
    }

    const category = inMemoryCategories.find(c => c.id === id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Parent category not found' });
    }

    const subExists = category.subcategories.some(
      s => s.name.toLowerCase() === subName.toLowerCase()
    );
    if (subExists) {
      return res.status(400).json({ success: false, message: `Subcategory "${subName}" already exists in ${category.name}` });
    }

    category.subcategories.push(newSub);
    return res.status(201).json({
      success: true,
      source: 'memory_fallback',
      message: `Subcategory "${subName}" added to ${category.name}`,
      data: category,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * DELETE /api/categories/:id/subcategories/:subName
 * Remove a subcategory from a category
 */
router.delete('/:id/subcategories/:subName', requireAdmin, async (req, res) => {
  const { id, subName } = req.params;
  const decodedSubName = decodeURIComponent(subName).trim();

  try {
    invalidateCache('categories');
    if (isMongoConnected) {
      const category = await Category.findOne({
        $or: [{ id: id }, { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }]
      });

      if (!category) {
        return res.status(404).json({ success: false, message: 'Parent category not found' });
      }

      const initialCount = category.subcategories.length;
      category.subcategories = category.subcategories.filter(
        s => s.name.toLowerCase() !== decodedSubName.toLowerCase()
      );

      if (category.subcategories.length === initialCount) {
        return res.status(404).json({ success: false, message: `Subcategory "${decodedSubName}" not found` });
      }

      await category.save();
      return res.json({
        success: true,
        source: 'mongodb',
        message: `Subcategory "${decodedSubName}" removed from ${category.name}`,
        data: category,
      });
    }

    const category = inMemoryCategories.find(c => c.id === id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Parent category not found' });
    }

    const initialCount = category.subcategories.length;
    category.subcategories = category.subcategories.filter(
      s => s.name.toLowerCase() !== decodedSubName.toLowerCase()
    );

    if (category.subcategories.length === initialCount) {
      return res.status(404).json({ success: false, message: `Subcategory "${decodedSubName}" not found` });
    }

    return res.json({
      success: true,
      source: 'memory_fallback',
      message: `Subcategory "${decodedSubName}" removed from ${category.name}`,
      data: category,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/categories/reset
 * Reset taxonomy back to initial default categories and subcategories
 */
router.post('/reset', requireAdmin, async (req, res) => {
  try {
    invalidateCache('categories');
    if (isMongoConnected) {
      await Category.deleteMany({});
      const seeded = await Category.insertMany(INITIAL_CATEGORIES);
      return res.json({
        success: true,
        source: 'mongodb',
        message: 'Categories taxonomy reset to default collections',
        data: seeded,
      });
    }

    inMemoryCategories = JSON.parse(JSON.stringify(INITIAL_CATEGORIES));
    return res.json({
      success: true,
      source: 'memory_fallback',
      message: 'Categories taxonomy reset to default collections',
      data: inMemoryCategories,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
