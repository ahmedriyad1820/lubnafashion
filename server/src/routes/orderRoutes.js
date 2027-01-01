import express from 'express';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { isMongoConnected } from '../config/db.js';
import { escapeRegex } from '../middleware/security.js';
import { requireAdmin } from '../middleware/auth.js';
import { noCache, invalidateCache } from '../middleware/cache.js';

const router = express.Router();
router.use(noCache);

// Helper: adjust Product stockCount in MongoDB (direction = -1 deducts, +1 restores)
async function adjustProductStock(items = [], direction = -1) {
  if (!isMongoConnected || !Array.isArray(items) || items.length === 0) return;

  for (const item of items) {
    const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
    const delta = direction * qty;
    const rawId = item._id || item.id;

    let product = null;
    if (rawId && mongoose.Types.ObjectId.isValid(String(rawId))) {
      product = await Product.findById(rawId);
    }
    if (!product && item.productCode) {
      product = await Product.findOne({ productCode: item.productCode });
    }
    if (!product && item.name) {
      product = await Product.findOne({ name: item.name });
    }

    if (product) {
      const currentStock = typeof product.stockCount === 'number' ? product.stockCount : 25;
      const nextStock = Math.max(0, currentStock + delta);
      product.stockCount = nextStock;
      product.inStock = nextStock > 0;
      await product.save();
    }
  }
  invalidateCache('products');
}

// Initial demo orders for fallback / demonstration
let inMemoryOrders = [
  {
    _id: 'ord-demo-1',
    orderId: 'LK-BD-2026-88214',
    customer: {
      fullName: 'Ayesha Siddiqua',
      phone: '+880 1712-345678',
      email: 'ayesha.s@example.com',
      address: 'House 42, Road 11, Block D, Banani',
      city: 'Dhaka',
      division: 'Dhaka',
      deliveryMethod: 'express',
      paymentMethod: 'bKash',
      portOfLoading: 'Chattogram Sea Port (CGP)',
      deliveryNotes: 'Please ring the bell twice.',
    },
    items: [
      {
        id: 'fallback-1',
        name: 'Royal Emerald Velvet Kaftan',
        price: 340,
        quantity: 1,
        size: 'M',
        image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&auto=format&fit=crop&q=80',
        productCode: 'LK-EMERALD-01',
      },
      {
        id: 'fallback-3',
        name: 'Gold Zari Festive Abaya',
        price: 260,
        quantity: 1,
        size: 'Free Size',
        image: 'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=800&auto=format&fit=crop&q=80',
        productCode: 'LK-ABAYA-03',
      }
    ],
    total: 600,
    status: 'Processing',
    estimatedDelivery: 'Thursday, Mar 26, 2026',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    _id: 'ord-demo-2',
    orderId: 'LK-BD-2026-90432',
    customer: {
      fullName: 'Tahmidur Rahman',
      phone: '+880 1819-876543',
      email: 'tahmid.rahman@example.com',
      address: 'Flat 5B, Skyline Heights, GEC Circle',
      city: 'Chattogram',
      division: 'Chattogram',
      deliveryMethod: 'standard',
      paymentMethod: 'cod',
      portOfLoading: 'Chattogram Sea Port (CGP)',
      deliveryNotes: 'Deliver between 2 PM - 5 PM',
    },
    items: [
      {
        id: 'fallback-4',
        name: 'Imperial Crimson Jacquard Kurta',
        price: 195,
        quantity: 1,
        size: 'L',
        image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80',
        productCode: 'LK-MEN-04',
      }
    ],
    total: 195,
    status: 'Pending',
    estimatedDelivery: 'Saturday, Mar 28, 2026',
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 18).toISOString(),
  },
  {
    _id: 'ord-demo-3',
    orderId: 'LK-BD-2026-77319',
    customer: {
      fullName: 'Nusrat Jahan',
      phone: '+880 1911-223344',
      email: 'nusrat.j@example.com',
      address: 'Holding 14, Upashahar',
      city: 'Sylhet',
      division: 'Sylhet',
      deliveryMethod: 'standard',
      paymentMethod: 'card',
      portOfLoading: 'Dhaka ICD Inland Port',
      deliveryNotes: 'Call before dispatching.',
    },
    items: [
      {
        id: 'fallback-6',
        name: 'Pure Pashmina Embroidered Shawl',
        price: 280,
        quantity: 2,
        size: 'Standard',
        image: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=800&auto=format&fit=crop&q=80',
        productCode: 'LK-ACC-06',
      }
    ],
    total: 560,
    status: 'Delivered',
    estimatedDelivery: 'Tuesday, Mar 24, 2026',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    _id: 'ord-demo-4',
    orderId: 'LK-BD-2026-65120',
    customer: {
      fullName: 'Farhana Kabir',
      phone: '+880 1610-998877',
      email: 'farhana.k@example.com',
      address: 'Road 5, Sector 7, Uttara',
      city: 'Dhaka',
      division: 'Dhaka',
      deliveryMethod: 'express',
      paymentMethod: 'bKash',
      portOfLoading: 'Hazrat Shahjalal Air Cargo (DAC)',
      deliveryNotes: '',
    },
    items: [
      {
        id: 'fallback-2',
        name: 'Midnight Silk Gala Gown',
        price: 420,
        quantity: 1,
        size: 'S',
        image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800&auto=format&fit=crop&q=80',
        productCode: 'LK-GOWN-02',
      }
    ],
    total: 420,
    status: 'Shipped',
    estimatedDelivery: 'Friday, Mar 27, 2026',
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
  }
];

// GET all orders
router.get('/', requireAdmin, async (req, res) => {
  const { status, search } = req.query;

  try {
    if (isMongoConnected) {
      let query = {};
      if (status && status !== 'All') {
        query.status = status;
      }
      if (search) {
        const safeSearch = escapeRegex(search);
        query.$or = [
          { orderId: { $regex: safeSearch, $options: 'i' } },
          { 'customer.fullName': { $regex: safeSearch, $options: 'i' } },
          { 'customer.phone': { $regex: safeSearch, $options: 'i' } },
          { 'customer.city': { $regex: safeSearch, $options: 'i' } },
          { 'customer.email': { $regex: safeSearch, $options: 'i' } },
        ];
      }

      let orders = await Order.find(query).sort({ createdAt: -1 });

      return res.json({
        success: true,
        source: 'mongodb',
        count: orders.length,
        data: orders,
      });
    }

    // In-memory fallback
    let filtered = [...inMemoryOrders];
    if (status && status !== 'All') {
      filtered = filtered.filter(o => o.status.toLowerCase() === status.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(o =>
        o.orderId.toLowerCase().includes(q) ||
        (o.customer?.fullName && o.customer.fullName.toLowerCase().includes(q)) ||
        (o.customer?.phone && o.customer.phone.toLowerCase().includes(q)) ||
        (o.customer?.city && o.customer.city.toLowerCase().includes(q)) ||
        (o.customer?.email && o.customer.email.toLowerCase().includes(q))
      );
    }

    return res.json({
      success: true,
      source: 'memory_fallback',
      count: filtered.length,
      data: filtered,
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single order by ID or orderId
router.get('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    if (isMongoConnected) {
      const order = await Order.findOne({
        $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { orderId: id }]
      });
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }
      return res.json({ success: true, source: 'mongodb', data: order });
    }

    const found = inMemoryOrders.find(o => o._id === id || o.orderId.toUpperCase() === id.toUpperCase());
    if (!found) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    return res.json({ success: true, source: 'memory_fallback', data: found });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create order
router.post('/', async (req, res) => {
  try {
    const rawCustomer = req.body.customer || {};

    // Assemble comprehensive delivery address
    const fullAddress = (
      rawCustomer.address ||
      [
        rawCustomer.apartment ? `Apt ${rawCustomer.apartment}` : null,
        rawCustomer.streetAddress,
        rawCustomer.thana,
        rawCustomer.district,
        rawCustomer.division
      ].filter(Boolean).join(', ') ||
      'Delivery Address Provided'
    ).trim();

    let city = (rawCustomer.city || rawCustomer.district || rawCustomer.division || 'Dhaka').trim();
    if (city.toLowerCase() === 'dhaka' && rawCustomer.division && rawCustomer.division.toLowerCase() !== 'dhaka') {
      city = (rawCustomer.district || rawCustomer.division).trim();
    }

    // Sanitize item objects
    const rawItems = Array.isArray(req.body.items) ? req.body.items : [];
    const formattedItems = rawItems.map((item, idx) => ({
      id: String(item.id || item._id || `item-${Date.now()}-${idx}`),
      _id: String(item._id || item.id || `item-${Date.now()}-${idx}`),
      name: item.name || 'Haute Couture Garment',
      price: typeof item.price === 'number' ? item.price : (parseFloat(item.price) || 0),
      quantity: typeof item.quantity === 'number' ? item.quantity : (parseInt(item.quantity) || 1),
      size: item.size || 'Free Size',
      color: item.color || '',
      image: item.image || '',
      productCode: item.productCode || '',
    }));

    const calculatedTotal = formattedItems.reduce((acc, it) => acc + (it.price * it.quantity), 0);
    const total = typeof req.body.total === 'number' ? req.body.total : (parseFloat(req.body.total) || calculatedTotal);

    const payload = {
      orderId: req.body.orderId || `LK-BD-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
      customer: {
        fullName: rawCustomer.fullName || rawCustomer.name || 'Valued Patron',
        phone: rawCustomer.phone || '',
        email: rawCustomer.email || '',
        address: fullAddress,
        streetAddress: rawCustomer.streetAddress || '',
        apartment: rawCustomer.apartment || '',
        thana: rawCustomer.thana || '',
        district: rawCustomer.district || '',
        city,
        division: rawCustomer.division || 'Dhaka',
        deliveryMethod: rawCustomer.deliveryMethod || 'standard',
        paymentMethod: rawCustomer.paymentMethod || 'cod',
        paymentSenderNumber: rawCustomer.paymentSenderNumber || '',
        paymentTransactionId: rawCustomer.paymentTransactionId || '',
        portOfLoading: rawCustomer.portOfLoading || 'Chattogram Sea Port (CGP)',
        deliveryNotes: rawCustomer.deliveryNotes || '',
      },
      items: formattedItems,
      total,
      status: req.body.status || 'Pending',
      estimatedDelivery: req.body.estimatedDelivery || '',
      notes: req.body.notes || '',
    };

    if (isMongoConnected) {
      const order = new Order(payload);
      const saved = await order.save();
      // Deduct stock for ordered items
      await adjustProductStock(formattedItems, -1);
      // Keep in-memory cache in sync
      inMemoryOrders.unshift(saved.toObject ? saved.toObject() : saved);
      return res.status(201).json({ success: true, source: 'mongodb', data: saved });
    }

    const newOrder = {
      ...payload,
      _id: `ord-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    inMemoryOrders.unshift(newOrder);

    return res.status(201).json({
      success: true,
      source: 'memory_fallback',
      message: 'Order recorded in active session',
      data: newOrder,
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// PATCH / PUT update order status
router.patch('/:id/status', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  try {
    if (isMongoConnected) {
      const existing = await Order.findOne({
        $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { orderId: id }]
      });
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }

      const prevStatus = existing.status;
      existing.status = status;
      existing.updatedAt = new Date();
      const order = await existing.save();

      // Restore stock if moved to Cancelled; deduct again if reactivated from Cancelled
      if (prevStatus !== 'Cancelled' && status === 'Cancelled') {
        await adjustProductStock(order.items, +1);
      } else if (prevStatus === 'Cancelled' && status !== 'Cancelled') {
        await adjustProductStock(order.items, -1);
      }

      return res.json({ success: true, source: 'mongodb', data: order });
    }

    const idx = inMemoryOrders.findIndex(o => o._id === id || o.orderId === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    inMemoryOrders[idx] = {
      ...inMemoryOrders[idx],
      status,
      updatedAt: new Date().toISOString()
    };

    return res.json({
      success: true,
      source: 'memory_fallback',
      message: 'Order status updated',
      data: inMemoryOrders[idx]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT update full order details
router.put('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    const rawCustomer = req.body.customer || {};
    const rawItems = Array.isArray(req.body.items) ? req.body.items : undefined;
    const nextStatus = req.body.status;

    if (isMongoConnected) {
      const existing = await Order.findOne({
        $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { orderId: id }]
      });
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }

      const prevStatus = existing.status;

      if (req.body.customer) {
        existing.customer = {
          ...(existing.customer?.toObject ? existing.customer.toObject() : existing.customer),
          ...rawCustomer
        };
      }
      if (rawItems && rawItems.length > 0) {
        existing.items = rawItems.map((item, idx) => ({
          id: String(item.id || item._id || `item-${Date.now()}-${idx}`),
          _id: String(item._id || item.id || `item-${Date.now()}-${idx}`),
          name: item.name || 'Haute Couture Garment',
          price: typeof item.price === 'number' ? item.price : (parseFloat(item.price) || 0),
          quantity: typeof item.quantity === 'number' ? item.quantity : (parseInt(item.quantity, 10) || 1),
          size: item.size || 'Free Size',
          color: item.color || '',
          image: item.image || '',
          productCode: item.productCode || '',
        }));
      }
      if (req.body.total !== undefined) {
        existing.total = Number(req.body.total) || 0;
      }
      if (nextStatus) {
        existing.status = nextStatus;
      }
      if (req.body.notes !== undefined) {
        existing.notes = req.body.notes;
      }
      existing.updatedAt = new Date();

      const saved = await existing.save();

      if (prevStatus !== 'Cancelled' && saved.status === 'Cancelled') {
        await adjustProductStock(saved.items, +1);
      } else if (prevStatus === 'Cancelled' && saved.status !== 'Cancelled') {
        await adjustProductStock(saved.items, -1);
      }

      const memIdx = inMemoryOrders.findIndex(o => o._id === String(saved._id) || o.orderId === saved.orderId);
      if (memIdx !== -1) {
        inMemoryOrders[memIdx] = saved.toObject ? saved.toObject() : saved;
      }

      return res.json({ success: true, source: 'mongodb', data: saved });
    }

    const idx = inMemoryOrders.findIndex(o => o._id === id || o.orderId === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    inMemoryOrders[idx] = {
      ...inMemoryOrders[idx],
      customer: req.body.customer ? { ...inMemoryOrders[idx].customer, ...rawCustomer } : inMemoryOrders[idx].customer,
      items: rawItems || inMemoryOrders[idx].items,
      total: req.body.total !== undefined ? Number(req.body.total) : inMemoryOrders[idx].total,
      status: nextStatus || inMemoryOrders[idx].status,
      updatedAt: new Date().toISOString()
    };

    return res.json({ success: true, source: 'memory_fallback', data: inMemoryOrders[idx] });
  } catch (error) {
    console.error('Error updating order:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// DELETE order
router.delete('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    let deleted = null;
    if (isMongoConnected) {
      deleted = await Order.findOneAndDelete({
        $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { orderId: id }]
      });
      if (deleted && deleted.status !== 'Cancelled') {
        await adjustProductStock(deleted.items, +1);
      }
    }

    // Always remove from in-memory fallback mirror too
    const idx = inMemoryOrders.findIndex(o => o._id === id || o.orderId === id);
    if (idx !== -1) {
      const removed = inMemoryOrders.splice(idx, 1)[0];
      if (!deleted) deleted = removed;
    }

    if (!deleted && isMongoConnected) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    return res.json({
      success: true,
      message: 'Order removed',
      data: deleted || { orderId: id }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
