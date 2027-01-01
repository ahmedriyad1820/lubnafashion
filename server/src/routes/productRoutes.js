import express from 'express';
import Product from '../models/Product.js';
import { sampleProducts } from '../data/seedData.js';
import { isMongoConnected } from '../config/db.js';
import { escapeRegex } from '../middleware/security.js';
import { requireAdmin } from '../middleware/auth.js';
import { cacheResponse, invalidateCache } from '../middleware/cache.js';

const router = express.Router();

// In-memory catalog state for seamless fallback when MongoDB is offline
let inMemoryProducts = sampleProducts.map((p, idx) => ({
  ...p,
  _id: `fallback-${idx + 1}`,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
}));

// Category matching helper
const matchesCategory = (product, catQuery) => {
  if (!catQuery || catQuery === 'All') return true;
  const q = catQuery.toLowerCase().trim();
  const prodCat = (product.category || '').toLowerCase();
  const prodParent = (product.parentCategory || '').toLowerCase();
  const prodSub = (product.subcategory || '').toLowerCase();

  if (q === 'women' || q === 'woman' || q === "for women's" || q === "women's") {
    return prodParent === 'women' || ['abayas', 'modest dresses', 'occasion wear', 'scarves & hijabs', 'women'].includes(prodCat);
  }
  if (q === 'men' || q === 'man' || q === "for men's" || q === "men's") {
    return prodParent === 'men' || prodCat === 'men';
  }
  if (q === 'kids' || q === 'kid' || q === "for kids" || q === "kids'") {
    return prodParent === 'kids' || prodCat === 'kids';
  }
  if (q === 'accessories' || q === 'accessory') {
    return prodParent === 'accessories' || prodCat === 'accessories';
  }

  return prodCat === q || prodParent === q || prodSub === q ||
         prodSub.includes(q) || q.includes(prodSub) ||
         prodCat.includes(q) || q.includes(prodCat);
};

// GET all products with optional category / search filtering
router.get('/', cacheResponse({ namespace: 'products', ttlSeconds: 60, browserMaxAge: 20 }), async (req, res) => {
  const { category, search } = req.query;

  try {
    if (isMongoConnected) {
      let query = {};
      if (category && category !== 'All') {
        const q = category.toLowerCase().trim();
        if (q === 'women' || q === 'woman' || q === "for women's" || q === "women's") {
          query.$or = [
            { parentCategory: { $regex: /^women$/i } },
            { category: { $in: [/^abayas$/i, /^modest dresses$/i, /^occasion wear$/i, /^scarves & hijabs$/i, /^women$/i] } }
          ];
        } else if (q === 'men' || q === 'man' || q === "for men's" || q === "men's") {
          query.$or = [
            { parentCategory: { $regex: /^men$/i } },
            { category: { $regex: /^men$/i } }
          ];
        } else if (q === 'kids' || q === 'kid' || q === "for kids") {
          query.$or = [
            { parentCategory: { $regex: /^kids$/i } },
            { category: { $regex: /^kids$/i } }
          ];
        } else if (q === 'accessories' || q === 'accessory') {
          query.$or = [
            { parentCategory: { $regex: /^accessories$/i } },
            { category: { $regex: /^accessories$/i } }
          ];
        } else {
          const safeCat = escapeRegex(category);
          query.$or = [
            { category: { $regex: new RegExp(`^${safeCat}$`, 'i') } },
            { subcategory: { $regex: new RegExp(safeCat, 'i') } },
            { parentCategory: { $regex: new RegExp(`^${safeCat}$`, 'i') } }
          ];
        }
      }
      if (search) {
        const safeSearch = escapeRegex(search);
        const searchCond = [
          { name: { $regex: safeSearch, $options: 'i' } },
          { description: { $regex: safeSearch, $options: 'i' } },
          { subtitle: { $regex: safeSearch, $options: 'i' } },
          { subcategory: { $regex: safeSearch, $options: 'i' } },
          { productCode: { $regex: safeSearch, $options: 'i' } }
        ];
        if (query.$or) {
          query = { $and: [{ $or: query.$or }, { $or: searchCond }] };
        } else {
          query.$or = searchCond;
        }
      }

      let products = await Product.find(query).sort({ createdAt: -1 });

      return res.json({
        success: true,
        source: 'mongodb',
        count: products.length,
        data: products,
      });
    }

    // Fallback if MongoDB is not connected yet
    let filtered = [...inMemoryProducts];
    if (category && category !== 'All') {
      filtered = filtered.filter(p => matchesCategory(p, category));
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        p => (p.name && p.name.toLowerCase().includes(q)) || 
             (p.description && p.description.toLowerCase().includes(q)) || 
             (p.subcategory && p.subcategory.toLowerCase().includes(q)) ||
             (p.productCode && p.productCode.toLowerCase().includes(q))
      );
    }

    return res.json({
      success: true,
      source: 'memory_fallback',
      message: 'MongoDB is currently disconnected; serving cached catalog. Start MongoDB to persist permanently.',
      count: filtered.length,
      data: filtered,
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single product by ID
router.get('/:id', cacheResponse({ namespace: 'products', ttlSeconds: 60, browserMaxAge: 20 }), async (req, res) => {
  try {
    if (isMongoConnected) {
      const product = await Product.findById(req.params.id);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }
      return res.json({ success: true, source: 'mongodb', data: product });
    }

    const fallbackProduct = inMemoryProducts.find(
      (p) => p._id === req.params.id || p.name.toLowerCase().includes(req.params.id.toLowerCase())
    ) || inMemoryProducts[0];

    return res.json({
      success: true,
      source: 'memory_fallback',
      data: fallbackProduct
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST seed / reset products in MongoDB
router.post('/seed', requireAdmin, async (req, res) => {
  try {
    invalidateCache('products');
    if (isMongoConnected) {
      await Product.deleteMany({});
      const inserted = await Product.insertMany(sampleProducts);
      return res.status(201).json({
        success: true,
        source: 'mongodb',
        message: `Successfully seeded ${inserted.length} products to MongoDB!`,
        count: inserted.length,
        data: inserted
      });
    }

    // Reset in-memory catalog
    inMemoryProducts = sampleProducts.map((p, idx) => ({
      ...p,
      _id: `fallback-${Date.now()}-${idx + 1}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));

    return res.status(200).json({
      success: true,
      source: 'memory_fallback',
      message: `Reset in-memory catalog with ${inMemoryProducts.length} default products!`,
      count: inMemoryProducts.length,
      data: inMemoryProducts
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create product
router.post('/', requireAdmin, async (req, res) => {
  try {
    invalidateCache('products');
    const payload = {
      name: req.body.name || 'Untitled Piece',
      subtitle: req.body.subtitle || '',
      description: req.body.description || 'Exclusive boutique garment handcrafted with finest fabrics.',
      price: Number(req.body.price) || 0,
      originalPrice: req.body.originalPrice ? Number(req.body.originalPrice) : null,
      category: req.body.category || 'Women',
      subcategory: req.body.subcategory || '',
      parentCategory: req.body.parentCategory || 'Women',
      productCode: req.body.productCode || `LK-${Math.floor(1000 + Math.random() * 9000)}`,
      image: (Array.isArray(req.body.images) && req.body.images.length > 0 ? req.body.images[0] : req.body.image) || 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&auto=format&fit=crop&q=80',
      images: Array.isArray(req.body.images) && req.body.images.length > 0
        ? req.body.images
        : (req.body.image ? [req.body.image] : []),
      inStock: req.body.inStock !== undefined ? Boolean(req.body.inStock) : true,
      stockCount: req.body.stockCount !== undefined ? Number(req.body.stockCount) : 25,
      rating: req.body.rating !== undefined ? Number(req.body.rating) : 4.9,
      reviewsCount: req.body.reviewsCount !== undefined ? Number(req.body.reviewsCount) : 10,
      isFeatured: Boolean(req.body.isFeatured),
      isNewArrival: Boolean(req.body.isNewArrival),
      isTopSeller: Boolean(req.body.isTopSeller),
      badge: req.body.badge || ''
    };

    if (isMongoConnected) {
      const product = new Product(payload);
      const saved = await product.save();
      inMemoryProducts.unshift(saved.toObject ? saved.toObject() : saved);
      return res.status(201).json({ success: true, source: 'mongodb', data: saved });
    }

    const newProduct = {
      ...payload,
      _id: `fallback-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    inMemoryProducts.unshift(newProduct);

    return res.status(201).json({
      success: true,
      source: 'memory_fallback',
      message: 'Product created in active catalog',
      data: newProduct
    });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT update product by ID
router.put('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    invalidateCache('products');
    const updateData = { ...req.body };
    delete updateData._id;

    if (updateData.price !== undefined) {
      updateData.price = Number(updateData.price) || 0;
    }
    if (updateData.originalPrice !== undefined) {
      updateData.originalPrice = updateData.originalPrice ? Number(updateData.originalPrice) : null;
    }
    if (updateData.stockCount !== undefined) {
      updateData.stockCount = Math.max(0, Number(updateData.stockCount) || 0);
      if (updateData.stockCount === 0) {
        updateData.inStock = false;
      } else if (updateData.inStock === undefined) {
        updateData.inStock = true;
      }
    }
    if (updateData.isNewArrival !== undefined) {
      updateData.isNewArrival = Boolean(updateData.isNewArrival);
    }
    if (updateData.isTopSeller !== undefined) {
      updateData.isTopSeller = Boolean(updateData.isTopSeller);
    }
    if (Array.isArray(updateData.images) && updateData.images.length > 0 && !updateData.image) {
      updateData.image = updateData.images[0];
    }

    if (isMongoConnected) {
      const updated = await Product.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true
      });
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }

      // Also keep in-memory fallback mirror in sync
      const memIdx = inMemoryProducts.findIndex(p => String(p._id) === String(id));
      if (memIdx !== -1) {
        inMemoryProducts[memIdx] = {
          ...inMemoryProducts[memIdx],
          ...(updated.toObject ? updated.toObject() : updated)
        };
      }

      return res.json({ success: true, source: 'mongodb', data: updated });
    }

    // In-memory update
    const index = inMemoryProducts.findIndex(p => String(p._id) === String(id));
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Product not found in catalog' });
    }

    inMemoryProducts[index] = {
      ...inMemoryProducts[index],
      ...updateData,
      _id: id,
      updatedAt: new Date().toISOString()
    };

    return res.json({
      success: true,
      source: 'memory_fallback',
      message: 'Product updated successfully',
      data: inMemoryProducts[index]
    });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// DELETE product by ID
router.delete('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    invalidateCache('products');
    let deleted = null;
    if (isMongoConnected) {
      deleted = await Product.findByIdAndDelete(id);
    }

    // Always remove from in-memory array too
    const memIdx = inMemoryProducts.findIndex(p => String(p._id) === String(id));
    if (memIdx !== -1) {
      const memRemoved = inMemoryProducts.splice(memIdx, 1)[0];
      if (!deleted) deleted = memRemoved;
    }

    if (!deleted && isMongoConnected) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    return res.json({
      success: true,
      message: 'Product removed from catalog',
      data: deleted || { _id: id }
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
