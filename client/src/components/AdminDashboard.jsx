import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Database,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Truck,
  ArrowLeft,
  X,
  ShieldCheck,
  TrendingUp,
  DollarSign,
  Users,
  Eye,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Star,
  Download,
  Sparkles,
  Layers,
  Lock,
  LogOut,
  ExternalLink,
  MapPin,
  Phone,
  Mail,
  Image as ImageIcon,
  Sliders,
  UploadCloud,
  RotateCcw,
  Camera,
  Tag,
  FolderTree,
  Sun,
  Moon,
  CreditCard,
  Menu
} from 'lucide-react';
import logoImg from './logo.jpg';
import { CATEGORY_TREE } from '../constants/categories';
import { isValidEmail, isValidPhone, isValidUsername } from '../utils/validation';
import {
  DEFAULT_HERO_SLIDES,
  DEFAULT_CATEGORY_IMAGES,
  DEFAULT_ANNOUNCEMENT,
  CURATED_PRESETS
} from '../constants/defaultMedia';

const DEFAULT_CATEGORIES = ["Women", "Men", "Kids", "Accessories"];

const SUBCATEGORY_MAP = {
  'Women': ['Abayas', 'Modest Dresses', 'Occasion Wear', 'Scarves & Hijabs', 'Kaftans', 'Sarees'],
  'Men': ['Bespoke Blazers', 'Tailored Kurtas', 'Jackets', 'Sherwanis', 'Panjabis'],
  'Kids': ['Princess Gowns', 'Festive Kurtas', 'Embroidered Sets', 'Party Dresses'],
  'Accessories': ['Handbags', 'Hijab Pins & Magnets', 'Fine Jewelry', 'Pashmina Shawls']
};

export default function AdminDashboard({
  onReturnToShop,
  allProducts = [],
  onRefreshProducts,
  siteMedia,
  onUpdateSiteMedia,
  categoryTree: externalCategoryTree,
  onUpdateCategoryTree,
  showToast
}) {
  // Authentication State (requires valid signed Bearer token)
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return (
      sessionStorage.getItem('lubna_admin_auth') === 'true' &&
      Boolean(sessionStorage.getItem('lubna_admin_token'))
    );
  });

  // Authenticated fetch helper for protected admin API routes (uses HttpOnly session cookie + Bearer fallback)
  const adminFetch = async (url, options = {}) => {
    const token = sessionStorage.getItem('lubna_admin_token') || '';
    const headers = {
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    const res = await fetch(url, { credentials: 'include', ...options, headers });
    if (res.status === 401) {
      sessionStorage.removeItem('lubna_admin_auth');
      sessionStorage.removeItem('lubna_admin_token');
      setIsAuthenticated(false);
      if (showToast) showToast('Admin session expired. Please sign in again.', true);
    }
    return res;
  };
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [setupFullName, setSetupFullName] = useState('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState('');
  const [setupRequired, setSetupRequired] = useState(false);
  const [isCheckingAuthStatus, setIsCheckingAuthStatus] = useState(true);
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);
  const [authError, setAuthError] = useState('');
  const [failedLoginCount, setFailedLoginCount] = useState(0);
  const [loginLockUntil, setLoginLockUntil] = useState(0);

  // Check if first-time admin setup is required & verify active HttpOnly session cookie
  useEffect(() => {
    let active = true;
    const checkSetupStatus = async () => {
      try {
        const res = await fetch('/api/auth/status', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          if (active && typeof data.setupRequired === 'boolean') {
            setSetupRequired(data.setupRequired);
          }
        }
        // Verify active server-side session (via HttpOnly cookie or Bearer token)
        const token = sessionStorage.getItem('lubna_admin_token') || '';
        const meRes = await fetch('/api/auth/me', {
          credentials: 'include',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (active && meRes.ok) {
          const meData = await meRes.json();
          if (meData.success && meData.user) {
            sessionStorage.setItem('lubna_admin_auth', 'true');
            if (meData.user.username) {
              sessionStorage.setItem('lubna_admin_username', meData.user.username);
            }
            setIsAuthenticated(true);
          }
        } else if (active && meRes.status === 401) {
          sessionStorage.removeItem('lubna_admin_auth');
          sessionStorage.removeItem('lubna_admin_token');
          setIsAuthenticated(false);
        }
      } catch {
        // ignore if server is unreachable
      } finally {
        if (active) setIsCheckingAuthStatus(false);
      }
    };
    checkSetupStatus();
    return () => { active = false; };
  }, []);

  // Active navigation tab: persisted across refreshes
  const VALID_ADMIN_TABS = ['overview', 'products', 'categories', 'orders', 'payments', 'users', 'media', 'system'];
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const saved = localStorage.getItem('lubna_admin_active_tab');
      return saved && VALID_ADMIN_TABS.includes(saved) ? saved : 'overview';
    } catch {
      return 'overview';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('lubna_admin_active_tab', activeTab);
    } catch { }
  }, [activeTab]);

  // Admin-only Light / Dark Theme State (defaults to light, persisted independently of storefront)
  const [adminTheme, setAdminTheme] = useState(() => {
    try {
      return localStorage.getItem('lubna_admin_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const handleToggleAdminTheme = () => {
    setAdminTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      try {
        localStorage.setItem('lubna_admin_theme', next);
      } catch { }
      return next;
    });
  };

  // Orders State
  const [orders, setOrders] = useState([]);
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);
  const [isOrderFormOpen, setIsOrderFormOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [orderFormData, setOrderFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: 'Dhaka',
    division: 'Dhaka',
    paymentMethod: 'cod',
    status: 'Pending',
    productId: '',
    itemName: '',
    quantity: 1,
    unitPrice: ''
  });

  // Users Directory State (Admin & Staff accounts only)
  const [customUsers, setCustomUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('lubna_admin_users');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const panelOnly = parsed.filter((u) => u.role !== 'Customer' && u.role !== 'VIP');
          if (panelOnly.length > 0) return panelOnly;
        }
      }
    } catch { }
    return [
      {
        id: 'usr-admin-1',
        name: 'Lubna Operations Lead',
        username: 'admin',
        email: 'admin@lubnakhanam.com',
        phone: '+880 1700-000000',
        role: 'Super Admin',
        status: 'Active',
        createdAt: new Date().toISOString(),
        isSystem: true
      }
    ];
  });
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('All');
  const [isUserFilterOpen, setIsUserFilterOpen] = useState(false);
  const userFilterRef = useRef(null);
  const [isProductFilterOpen, setIsProductFilterOpen] = useState(false);
  const productFilterRef = useRef(null);
  const [isOrderFilterOpen, setIsOrderFilterOpen] = useState(false);
  const orderFilterRef = useRef(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [expandedMobileRows, setExpandedMobileRows] = useState({});

  const toggleMobileRow = (rowKey) => {
    setExpandedMobileRows((prev) => ({
      ...prev,
      [rowKey]: !prev[rowKey]
    }));
  };

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setIsMobileSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  useEffect(() => {
    if (isMobileSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileSidebarOpen]);
  const [paymentSearchQuery, setPaymentSearchQuery] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('All');
  const [isPaymentFilterOpen, setIsPaymentFilterOpen] = useState(false);
  const paymentFilterRef = useRef(null);
  const [paymentRecords, setPaymentRecords] = useState(() => {
    try {
      const saved = localStorage.getItem('lubna_payment_collections');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [manualPayments, setManualPayments] = useState(() => {
    try {
      const saved = localStorage.getItem('lubna_manual_payments');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [hiddenPaymentIds, setHiddenPaymentIds] = useState(() => {
    try {
      const saved = localStorage.getItem('lubna_hidden_payments');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [editingPaymentRow, setEditingPaymentRow] = useState(null);
  const [isAddPaymentModalOpen, setIsAddPaymentModalOpen] = useState(false);
  const [isOrderRefDropdownOpen, setIsOrderRefDropdownOpen] = useState(false);
  const [orderRefSearch, setOrderRefSearch] = useState('');
  const orderRefDropdownRef = useRef(null);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);
  const [newPaymentForm, setNewPaymentForm] = useState({
    orderRef: '',
    customerName: '',
    phone: '',
    method: 'COD',
    total: '',
    collected: '',
    status: 'Paid',
    date: new Date().toISOString().slice(0, 10)
  });
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);

  useEffect(() => {
    if (!isUserFilterOpen && !isProductFilterOpen && !isOrderFilterOpen && !isPaymentFilterOpen && !isOrderRefDropdownOpen && !isProfileMenuOpen) return;
    const handleOutsideClick = (event) => {
      if (isUserFilterOpen && userFilterRef.current && !userFilterRef.current.contains(event.target)) {
        setIsUserFilterOpen(false);
      }
      if (isProductFilterOpen && productFilterRef.current && !productFilterRef.current.contains(event.target)) {
        setIsProductFilterOpen(false);
      }
      if (isOrderFilterOpen && orderFilterRef.current && !orderFilterRef.current.contains(event.target)) {
        setIsOrderFilterOpen(false);
      }
      if (isPaymentFilterOpen && paymentFilterRef.current && !paymentFilterRef.current.contains(event.target)) {
        setIsPaymentFilterOpen(false);
      }
      if (isOrderRefDropdownOpen && orderRefDropdownRef.current && !orderRefDropdownRef.current.contains(event.target)) {
        setIsOrderRefDropdownOpen(false);
      }
      if (isProfileMenuOpen && profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsUserFilterOpen(false);
        setIsProductFilterOpen(false);
        setIsOrderFilterOpen(false);
        setIsPaymentFilterOpen(false);
        setIsOrderRefDropdownOpen(false);
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isUserFilterOpen, isProductFilterOpen, isOrderFilterOpen, isPaymentFilterOpen, isOrderRefDropdownOpen, isProfileMenuOpen]);
  const [editingUser, setEditingUser] = useState(null);
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    username: '',
    password: '',
    email: '',
    phone: '',
    role: 'Admin',
    status: 'Active',
    avatar: ''
  });

  // Products State
  const [products, setProducts] = useState(allProducts);
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('All');
  const [editingProduct, setEditingProduct] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deletingProductId, setDeletingProductId] = useState(null);
  const [isSubmittingProduct, setIsSubmittingProduct] = useState(false);

  // Category & Subcategory Taxonomy State
  const [categoryTree, setCategoryTree] = useState(() => {
    if (externalCategoryTree && externalCategoryTree.length > 0) return externalCategoryTree;
    try {
      const saved = localStorage.getItem('lubna_categories');
      return saved ? JSON.parse(saved) : CATEGORY_TREE;
    } catch {
      return CATEGORY_TREE;
    }
  });

  useEffect(() => {
    if (externalCategoryTree && externalCategoryTree.length > 0) {
      setCategoryTree(externalCategoryTree);
    }
  }, [externalCategoryTree]);

  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
  const [isSubmittingCategory, setIsSubmittingCategory] = useState(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState(null);
  const [selectedSubcatParent, setSelectedSubcatParent] = useState('');
  const [subcatTableFilter, setSubcatTableFilter] = useState('All');
  const [newSubcategoryInputs, setNewSubcategoryInputs] = useState({});
  const [newCategoryFormData, setNewCategoryFormData] = useState({
    name: '',
    shortName: '',
    itemEstimate: '100+ Items',
    subcategories: '',
  });

  // Database / System Health State
  const [dbHealth, setDbHealth] = useState(null);
  const [isSeeding, setIsSeeding] = useState(false);

  // Media / Website Visual Assets State
  const [mediaData, setMediaData] = useState(() => {
    if (siteMedia) return siteMedia;
    try {
      const saved = localStorage.getItem('lubna_site_media');
      return saved ? JSON.parse(saved) : {
        heroSlides: DEFAULT_HERO_SLIDES,
        categoryImages: DEFAULT_CATEGORY_IMAGES,
        newsletterImage: '',
        announcementText: DEFAULT_ANNOUNCEMENT
      };
    } catch {
      return {
        heroSlides: DEFAULT_HERO_SLIDES,
        categoryImages: DEFAULT_CATEGORY_IMAGES,
        newsletterImage: '',
        announcementText: DEFAULT_ANNOUNCEMENT
      };
    }
  });

  const [activeMediaSubSection, setActiveMediaSubSection] = useState('hero'); // 'hero' | 'categories' | 'banners' | 'presets'
  const [isSavingMedia, setIsSavingMedia] = useState(false);
  const [isResettingMedia, setIsResettingMedia] = useState(false);

  useEffect(() => {
    if (siteMedia) {
      setMediaData(siteMedia);
    }
  }, [siteMedia]);

  // Save media to backend and localStorage
  const handleSaveMedia = async () => {
    setIsSavingMedia(true);
    try {
      const res = await adminFetch('/api/media', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mediaData)
      });
      const data = await res.json();
      if (res.ok && data.data) {
        setMediaData(data.data);
        localStorage.setItem('lubna_site_media', JSON.stringify(data.data));
        if (onUpdateSiteMedia) onUpdateSiteMedia(data.data);
        if (showToast) showToast('🎉 Website media & banners updated live!');
      } else {
        localStorage.setItem('lubna_site_media', JSON.stringify(mediaData));
        if (onUpdateSiteMedia) onUpdateSiteMedia(mediaData);
        if (showToast) showToast('Website media updated in active session');
      }
    } catch {
      localStorage.setItem('lubna_site_media', JSON.stringify(mediaData));
      if (onUpdateSiteMedia) onUpdateSiteMedia(mediaData);
      if (showToast) showToast('Media updated locally');
    } finally {
      setIsSavingMedia(false);
    }
  };

  // Reset media to factory defaults
  const handleResetMedia = async () => {
    if (!window.confirm('Reset all website images (hero slides, category banners, newsletter) to factory defaults?')) return;
    setIsResettingMedia(true);
    try {
      const res = await adminFetch('/api/media/reset', { method: 'POST' });
      const data = await res.json();
      const resetObj = data.data || {
        heroSlides: DEFAULT_HERO_SLIDES,
        categoryImages: DEFAULT_CATEGORY_IMAGES,
        newsletterImage: '',
        announcementText: DEFAULT_ANNOUNCEMENT
      };
      setMediaData(resetObj);
      localStorage.setItem('lubna_site_media', JSON.stringify(resetObj));
      if (onUpdateSiteMedia) onUpdateSiteMedia(resetObj);
      if (showToast) showToast('Factory media restored');
    } catch {
      const resetObj = {
        heroSlides: DEFAULT_HERO_SLIDES,
        categoryImages: DEFAULT_CATEGORY_IMAGES,
        newsletterImage: '',
        announcementText: DEFAULT_ANNOUNCEMENT
      };
      setMediaData(resetObj);
      localStorage.setItem('lubna_site_media', JSON.stringify(resetObj));
      if (onUpdateSiteMedia) onUpdateSiteMedia(resetObj);
      if (showToast) showToast('Factory media restored');
    } finally {
      setIsResettingMedia(false);
    }
  };

  // Hero Slide Handlers
  const handleUpdateSlideField = (index, field, value) => {
    setMediaData(prev => {
      const updated = [...prev.heroSlides];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, heroSlides: updated };
    });
  };

  const handleAddHeroSlide = () => {
    const newSlide = {
      id: Date.now(),
      tag: 'New Season 2026',
      title: 'Haute Couture Ensemble',
      description: 'Handcrafted luxury garments curated with luminous silks and bespoke details.',
      bgImage: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&h=900&q=80',
      thumbImage: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=260&q=80',
      category: 'Modest Dresses',
      bgPosition: 'center center'
    };
    setMediaData(prev => ({
      ...prev,
      heroSlides: [...prev.heroSlides, newSlide]
    }));
    if (showToast) showToast('New hero slide added. Click "Save Media Changes" to publish.');
  };

  const handleDeleteHeroSlide = (index) => {
    if (mediaData.heroSlides.length <= 1) {
      if (showToast) showToast('Must retain at least 1 hero slide.', true);
      return;
    }
    setMediaData(prev => ({
      ...prev,
      heroSlides: prev.heroSlides.filter((_, i) => i !== index)
    }));
  };

  // Category Image Handler
  const handleUpdateCategoryImage = (catKey, url) => {
    setMediaData(prev => ({
      ...prev,
      categoryImages: {
        ...prev.categoryImages,
        [catKey]: url
      }
    }));
  };

  // Apply Preset to Slide or Category
  const handleApplyPresetToSlide = (slideIndex, preset) => {
    setMediaData(prev => {
      const updated = [...prev.heroSlides];
      updated[slideIndex] = {
        ...updated[slideIndex],
        bgImage: preset.heroBg,
        thumbImage: preset.thumb,
        title: preset.name
      };
      return { ...prev, heroSlides: updated };
    });
    if (showToast) showToast(`Applied "${preset.name}" preset to Slide #${slideIndex + 1}`);
  };

  const handleApplyPresetToCategory = (catKey, preset) => {
    setMediaData(prev => ({
      ...prev,
      categoryImages: {
        ...prev.categoryImages,
        [catKey]: preset.heroBg
      }
    }));
    if (showToast) showToast(`Applied "${preset.name}" to ${catKey} category image`);
  };

  // Sync internal products with prop if updated externally
  useEffect(() => {
    if (Array.isArray(allProducts)) {
      setProducts(allProducts);
    }
  }, [allProducts]);

  // Check Database status
  const checkHealth = async () => {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = await res.json();
        setDbHealth(data);
      }
    } catch {
      setDbHealth({
        status: 'offline',
        database: { connected: false, state: 'Disconnected' }
      });
    }
  };

  // Fetch orders from API + localStorage
  const fetchOrders = async () => {
    setIsOrdersLoading(true);
    try {
      const res = await adminFetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        let apiOrders = data.data || [];

        // Only keep genuinely recent checkout orders that haven't synced yet (under 2 minutes old)
        try {
          const localStored = JSON.parse(localStorage.getItem('lubna_orders') || '[]');
          const apiIds = new Set(apiOrders.map(o => o.orderId));
          const missingLocal = localStored.filter(o => {
            if (apiIds.has(o.orderId)) return false;
            const age = Date.now() - new Date(o.createdAt || 0).getTime();
            return age > 0 && age < 120000;
          });
          setOrders(apiOrders.length > 0 ? [...apiOrders, ...missingLocal] : missingLocal);
        } catch {
          setOrders(apiOrders);
        }
      } else {
        const localStored = JSON.parse(localStorage.getItem('lubna_orders') || '[]');
        setOrders(localStored);
      }
    } catch {
      const localStored = JSON.parse(localStorage.getItem('lubna_orders') || '[]');
      setOrders(localStored);
    } finally {
      setIsOrdersLoading(false);
    }
  };

  // Comprehensive Address Formatter for Bangladeshi E-Commerce
  const formatCustomerAddress = (customer) => {
    if (!customer) {
      return {
        street: 'Address on file',
        location: 'Dhaka, Bangladesh',
        full: 'Dhaka, Bangladesh'
      };
    }

    // 1. Street Address & Apartment
    let street = customer.streetAddress?.trim() || '';
    if (customer.apartment?.trim()) {
      street = street ? `Apt ${customer.apartment.trim()}, ${street}` : `Apt ${customer.apartment.trim()}`;
    }

    // If streetAddress wasn't stored separately, extract from composite address
    if (!street && customer.address?.trim()) {
      const parts = customer.address.split(',').map(s => s.trim()).filter(Boolean);
      if (parts.length > 2) {
        street = parts.slice(0, parts.length - 2).join(', ');
      } else {
        street = customer.address.trim();
      }
    }
    if (!street) street = customer.address?.trim() || 'Address on file';

    // 2. Thana, District, Division without duplicate repetition
    const thana = customer.thana?.trim() || '';
    const rawDistrict = customer.district?.trim() || '';
    const rawDivision = customer.division?.trim() || '';
    const rawCity = customer.city?.trim() || '';

    // Fix cases where city was mistakenly defaulted to Dhaka while division is another division
    const validCity = (rawCity.toLowerCase() === 'dhaka' && rawDivision && rawDivision.toLowerCase() !== 'dhaka')
      ? rawDivision
      : rawCity;

    const district = rawDistrict || (validCity.toLowerCase() !== rawDivision.toLowerCase() ? validCity : '');
    const division = rawDivision || validCity || 'Dhaka';

    const geoParts = [];
    if (thana) geoParts.push(thana);
    if (district && district.toLowerCase() !== thana.toLowerCase()) {
      geoParts.push(district);
    }
    if (division && (!district || division.toLowerCase() !== district.toLowerCase()) && division.toLowerCase() !== thana.toLowerCase()) {
      geoParts.push(division);
    }

    const location = geoParts.length > 0 ? geoParts.join(', ') : (division || 'Bangladesh');

    // 3. Full Address
    const full = customer.address?.trim() || [street, location].filter(Boolean).join(', ');

    return { street, location, full };
  };

  // Category & Subcategory Taxonomy Handlers
  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const data = await res.json();
        if (data.data && Array.isArray(data.data) && data.data.length > 0) {
          setCategoryTree(data.data);
          localStorage.setItem('lubna_categories', JSON.stringify(data.data));
          if (onUpdateCategoryTree) onUpdateCategoryTree(data.data);
        }
      }
    } catch (err) {
      console.warn('Could not fetch categories:', err);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryFormData.name.trim()) return;
    setIsSubmittingCategory(true);
    try {
      const subs = newCategoryFormData.subcategories
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

      const res = await adminFetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCategoryFormData.name.trim(),
          shortName: newCategoryFormData.shortName.trim() || newCategoryFormData.name.trim(),
          itemEstimate: newCategoryFormData.itemEstimate.trim() || '100+ Items',
          subcategories: subs,
        }),
      });

      const data = await res.json();
      if (res.ok && data.data) {
        const updatedTree = [...categoryTree, data.data];
        setCategoryTree(updatedTree);
        localStorage.setItem('lubna_categories', JSON.stringify(updatedTree));
        if (onUpdateCategoryTree) onUpdateCategoryTree(updatedTree);
        setIsAddCategoryModalOpen(false);
        setNewCategoryFormData({ name: '', shortName: '', itemEstimate: '100+ Items', subcategories: '' });
        if (showToast) showToast(`Category "${data.data.name}" created successfully`);
      } else {
        if (showToast) showToast(data.message || 'Error creating category', true);
      }
    } catch (err) {
      if (showToast) showToast(`Failed to create category: ${err.message}`, true);
    } finally {
      setIsSubmittingCategory(false);
    }
  };

  const handleConfirmDeleteCategory = async (catId) => {
    try {
      const res = await adminFetch(`/api/categories/${catId}`, { method: 'DELETE' });
      if (res.ok) {
        const updatedTree = categoryTree.filter(c => c.id !== catId && c._id !== catId);
        setCategoryTree(updatedTree);
        localStorage.setItem('lubna_categories', JSON.stringify(updatedTree));
        if (onUpdateCategoryTree) onUpdateCategoryTree(updatedTree);
        if (showToast) showToast('Category deleted successfully');
      } else {
        const data = await res.json();
        if (showToast) showToast(data.message || 'Could not delete category', true);
      }
    } catch (err) {
      if (showToast) showToast('Error deleting category', true);
    } finally {
      setDeletingCategoryId(null);
    }
  };

  const handleQuickAddSubcategory = async (catId) => {
    const subName = (newSubcategoryInputs[catId] || '').trim();
    if (!subName) return;

    try {
      const res = await adminFetch(`/api/categories/${catId}/subcategories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: subName }),
      });

      const data = await res.json();
      if (res.ok && data.data) {
        const updatedTree = categoryTree.map(c => (c.id === catId || c._id === catId) ? data.data : c);
        setCategoryTree(updatedTree);
        localStorage.setItem('lubna_categories', JSON.stringify(updatedTree));
        if (onUpdateCategoryTree) onUpdateCategoryTree(updatedTree);
        setNewSubcategoryInputs(prev => ({ ...prev, [catId]: '' }));
        if (showToast) showToast(`Added "${subName}" to ${data.data.name}`);
      } else {
        if (showToast) showToast(data.message || 'Could not add subcategory', true);
      }
    } catch (err) {
      if (showToast) showToast(`Failed to add subcategory: ${err.message}`, true);
    }
  };

  const handleDeleteSubcategory = async (catId, subName) => {
    try {
      const res = await adminFetch(`/api/categories/${catId}/subcategories/${encodeURIComponent(subName)}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (res.ok && data.data) {
        const updatedTree = categoryTree.map(c => (c.id === catId || c._id === catId) ? data.data : c);
        setCategoryTree(updatedTree);
        localStorage.setItem('lubna_categories', JSON.stringify(updatedTree));
        if (onUpdateCategoryTree) onUpdateCategoryTree(updatedTree);
        if (showToast) showToast(`Removed subcategory "${subName}"`);
      } else {
        if (showToast) showToast(data.message || 'Could not remove subcategory', true);
      }
    } catch (err) {
      if (showToast) showToast('Error deleting subcategory', true);
    }
  };

  const handleResetCategories = async () => {
    if (!window.confirm('Reset categories & subcategories back to default collections?')) return;
    try {
      const res = await adminFetch('/api/categories/reset', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.data) {
        setCategoryTree(data.data);
        localStorage.setItem('lubna_categories', JSON.stringify(data.data));
        if (onUpdateCategoryTree) onUpdateCategoryTree(data.data);
        if (showToast) showToast('Categories reset to factory default taxonomy');
      }
    } catch {
      if (showToast) showToast('Error resetting categories', true);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      checkHealth();
      fetchOrders();
      fetchCategories();

      const handleOrderSync = () => {
        fetchOrders();
      };
      window.addEventListener('lubna_new_order', handleOrderSync);
      window.addEventListener('storage', handleOrderSync);

      return () => {
        window.removeEventListener('lubna_new_order', handleOrderSync);
        window.removeEventListener('storage', handleOrderSync);
      };
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated && (activeTab === 'orders' || activeTab === 'overview')) {
      fetchOrders();
    }
  }, [activeTab, isAuthenticated]);

  // Authentication Handlers
  const handleFirstTimeSetup = async (e) => {
    e?.preventDefault();
    const name = setupFullName.trim();
    const uname = authUsername.trim().toLowerCase();
    const pwd = authPassword;

    if (name.length < 2) {
      setAuthError('Full name must be at least 2 characters.');
      return;
    }
    if (!isValidUsername(uname)) {
      setAuthError('User ID must be 3–24 letters, numbers, dots, hyphens, or underscores.');
      return;
    }
    if (pwd.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (pwd !== setupConfirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    setIsSubmittingAuth(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, username: uname, password: pwd })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        sessionStorage.setItem('lubna_admin_auth', 'true');
        if (data.token) sessionStorage.setItem('lubna_admin_token', data.token);
        sessionStorage.setItem('lubna_admin_username', uname);
        setSetupRequired(false);
        setActiveTab('overview');
        setIsAuthenticated(true);
        setAuthPassword('');
        setSetupConfirmPassword('');

        // Sync primary user into local directory display
        const primaryEntry = {
          id: data.user?._id || 'usr-admin-1',
          name: data.user?.name || name,
          username: uname,
          email: data.user?.email || '—',
          phone: data.user?.phone || '—',
          role: 'Super Admin',
          status: 'Active',
          createdAt: data.user?.createdAt || new Date().toISOString(),
          isSystem: true
        };
        setCustomUsers((prev) => {
          const filtered = prev.filter((u) => !u.isSystem && (u.username || '').toLowerCase() !== uname);
          const next = [primaryEntry, ...filtered];
          try {
            localStorage.setItem('lubna_admin_users', JSON.stringify(next));
          } catch { }
          return next;
        });

        if (showToast) showToast('Super Admin account created! Setup is now locked.');
      } else {
        if (res.status === 403) {
          setSetupRequired(false);
        }
        setAuthError(data.message || 'Could not complete initial setup.');
      }
    } catch (err) {
      setAuthError('Server unreachable. Please ensure the backend server is running.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleLogin = async (e) => {
    e?.preventDefault();
    const now = Date.now();
    if (loginLockUntil > now) {
      const waitSec = Math.ceil((loginLockUntil - now) / 1000);
      setAuthError(`Too many failed attempts. Try again in ${waitSec}s.`);
      return;
    }

    const uname = authUsername.trim().toLowerCase();
    const pwd = authPassword;

    if (!uname || !pwd) {
      setAuthError('User ID and password are required.');
      return;
    }

    setIsSubmittingAuth(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: uname, password: pwd })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        sessionStorage.setItem('lubna_admin_auth', 'true');
        if (data.token) sessionStorage.setItem('lubna_admin_token', data.token);
        sessionStorage.setItem('lubna_admin_username', uname);
        setActiveTab('overview');
        setIsAuthenticated(true);
        setAuthError('');
        setFailedLoginCount(0);
        setLoginLockUntil(0);
        setAuthPassword('');
        if (showToast) showToast(`Welcome back, ${data.user?.name || uname}`);
        return;
      }

      if (data.setupRequired) {
        setSetupRequired(true);
        setAuthError('No admin account exists yet. Please complete first-time setup.');
        return;
      }

      // Check secondary staff accounts stored locally (only if they have an explicit password)
      const matchedLocal = customUsers.find(
        (u) => !u.isSystem && (u.username || '').toLowerCase() === uname && u.password && u.password === pwd
      );
      if (matchedLocal) {
        if (matchedLocal.status === 'Inactive') {
          setAuthError('This admin account is currently inactive.');
          return;
        }
        sessionStorage.setItem('lubna_admin_auth', 'true');
        sessionStorage.setItem('lubna_admin_username', uname);
        setActiveTab('overview');
        setIsAuthenticated(true);
        setAuthError('');
        setFailedLoginCount(0);
        setLoginLockUntil(0);
        setAuthPassword('');
        if (showToast) showToast(`Authenticated as ${matchedLocal.name}`);
        return;
      }

      const nextFails = failedLoginCount + 1;
      setFailedLoginCount(nextFails);
      if (nextFails >= 5) {
        setLoginLockUntil(Date.now() + 30 * 1000);
        setFailedLoginCount(0);
        setAuthError('Too many failed attempts. Login locked for 30 seconds.');
      } else {
        setAuthError(data.message || `Invalid User ID or password (${5 - nextFails} attempts remaining).`);
      }
    } catch {
      setAuthError('Unable to reach authentication server.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleLogout = async () => {
    const token = sessionStorage.getItem('lubna_admin_token') || '';
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
    } catch {
      // Clear local session state even if network request fails
    }
    sessionStorage.removeItem('lubna_admin_auth');
    sessionStorage.removeItem('lubna_admin_token');
    setIsAuthenticated(false);
    setAuthUsername('');
    setAuthPassword('');
    if (showToast) showToast('Logged out of Admin Portal');
  };

  // Orders update handler
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await adminFetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        setOrders(prev =>
          prev.map(o => (o.orderId === orderId || o._id === orderId) ? { ...o, status: newStatus } : o)
        );
        if (selectedOrderDetails && (selectedOrderDetails.orderId === orderId || selectedOrderDetails._id === orderId)) {
          setSelectedOrderDetails(prev => ({ ...prev, status: newStatus }));
        }
        if (onRefreshProducts) onRefreshProducts();
        if (showToast) showToast(`Order ${orderId} updated to ${newStatus}`);
      } else {
        // Update locally
        setOrders(prev =>
          prev.map(o => (o.orderId === orderId || o._id === orderId) ? { ...o, status: newStatus } : o)
        );
        if (showToast) showToast(`Order ${orderId} status updated to ${newStatus} (Active session)`);
      }
    } catch {
      setOrders(prev =>
        prev.map(o => (o.orderId === orderId || o._id === orderId) ? { ...o, status: newStatus } : o)
      );
      if (showToast) showToast(`Order status updated`);
    }
  };

  // Delete Order
  const handleOpenAddOrder = () => {
    const firstProd = products[0];
    setEditingOrder(null);
    setOrderFormData({
      fullName: '',
      phone: '',
      email: '',
      address: '',
      city: 'Dhaka',
      division: 'Dhaka',
      paymentMethod: 'cod',
      status: 'Pending',
      productId: firstProd ? (firstProd._id || firstProd.id) : '',
      itemName: firstProd ? firstProd.name : '',
      quantity: 1,
      unitPrice: firstProd ? String(firstProd.price || 0) : ''
    });
    setIsOrderFormOpen(true);
  };

  const handleOpenEditOrder = (order) => {
    const firstItem = order.items?.[0] || {};
    const matchedProd = products.find(
      (p) =>
        String(p._id) === String(firstItem._id || firstItem.id) ||
        (firstItem.productCode && p.productCode === firstItem.productCode) ||
        (firstItem.name && p.name === firstItem.name)
    );
    setEditingOrder(order);
    setOrderFormData({
      fullName: order.customer?.fullName || '',
      phone: order.customer?.phone || '',
      email: order.customer?.email || '',
      address: order.customer?.streetAddress || order.customer?.address || '',
      city: order.customer?.district || order.customer?.city || 'Dhaka',
      division: order.customer?.division || 'Dhaka',
      paymentMethod: (order.customer?.paymentMethod || 'cod').toLowerCase(),
      status: order.status || 'Pending',
      productId: matchedProd ? (matchedProd._id || matchedProd.id) : '',
      itemName: firstItem.name || '',
      quantity: Number(firstItem.quantity || 1),
      unitPrice: String(firstItem.price !== undefined ? firstItem.price : (order.total || ''))
    });
    setIsOrderFormOpen(true);
  };

  const handleOrderProductChange = (prodId) => {
    const prod = products.find((p) => String(p._id || p.id) === String(prodId));
    if (prod) {
      setOrderFormData((prev) => ({
        ...prev,
        productId: prodId,
        itemName: prod.name,
        unitPrice: String(prod.price || 0)
      }));
    } else {
      setOrderFormData((prev) => ({ ...prev, productId: prodId }));
    }
  };

  const handleSubmitOrderForm = async (e) => {
    e.preventDefault();
    if (!orderFormData.fullName.trim() || orderFormData.fullName.trim().length < 2) {
      if (showToast) showToast('Customer name must be at least 2 characters', true);
      return;
    }
    if (!orderFormData.phone.trim() || !isValidPhone(orderFormData.phone)) {
      if (showToast) showToast('Enter a valid phone number (e.g. 017XXXXXXXX)', true);
      return;
    }
    if (orderFormData.email.trim() && !isValidEmail(orderFormData.email)) {
      if (showToast) showToast('Enter a valid email address', true);
      return;
    }
    if (!orderFormData.address.trim() || orderFormData.address.trim().length < 3) {
      if (showToast) showToast('Delivery address must be at least 3 characters', true);
      return;
    }
    const qtyCheck = parseInt(orderFormData.quantity, 10);
    const priceCheck = Number(orderFormData.unitPrice);
    if (!qtyCheck || qtyCheck < 1) {
      if (showToast) showToast('Quantity must be at least 1', true);
      return;
    }
    if (Number.isNaN(priceCheck) || priceCheck <= 0) {
      if (showToast) showToast('Unit price must be greater than 0', true);
      return;
    }

    setIsSubmittingOrder(true);
    const qty = Math.max(1, parseInt(orderFormData.quantity, 10) || 1);
    const unitPrice = Math.max(0, Number(orderFormData.unitPrice) || 0);
    const matchedProd = products.find((p) => String(p._id || p.id) === String(orderFormData.productId));

    const itemObj = {
      id: matchedProd ? String(matchedProd._id || matchedProd.id) : `item-${Date.now()}`,
      _id: matchedProd ? String(matchedProd._id || matchedProd.id) : `item-${Date.now()}`,
      name: orderFormData.itemName.trim() || matchedProd?.name || 'Haute Couture Garment',
      price: unitPrice,
      quantity: qty,
      size: 'Free Size',
      image: matchedProd?.image || editingOrder?.items?.[0]?.image || '',
      productCode: matchedProd?.productCode || editingOrder?.items?.[0]?.productCode || ''
    };

    const total = qty * unitPrice;

    const payload = {
      customer: {
        fullName: orderFormData.fullName.trim(),
        phone: orderFormData.phone.trim(),
        email: orderFormData.email.trim(),
        address: orderFormData.address.trim() || `${orderFormData.city}, ${orderFormData.division}`,
        streetAddress: orderFormData.address.trim(),
        city: orderFormData.city.trim() || 'Dhaka',
        district: orderFormData.city.trim() || 'Dhaka',
        division: orderFormData.division.trim() || 'Dhaka',
        paymentMethod: orderFormData.paymentMethod || 'cod'
      },
      items: editingOrder && editingOrder.items?.length > 1
        ? [itemObj, ...editingOrder.items.slice(1)]
        : [itemObj],
      total: editingOrder && editingOrder.items?.length > 1
        ? total + editingOrder.items.slice(1).reduce((s, it) => s + Number(it.price || 0) * Number(it.quantity || 1), 0)
        : total,
      status: orderFormData.status || 'Pending'
    };

    try {
      if (editingOrder) {
        const targetId = editingOrder.orderId || editingOrder._id;
        const res = await adminFetch(`/api/orders/${targetId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const data = await res.json();
          const updatedOrder = data.data || { ...editingOrder, ...payload };
          setOrders((prev) => prev.map((o) => (o.orderId === targetId || o._id === targetId ? updatedOrder : o)));
          if (onRefreshProducts) onRefreshProducts();
          if (showToast) showToast(`Updated order ${targetId}`);
        } else {
          if (showToast) showToast('Failed to update order', true);
        }
      } else {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const data = await res.json();
          if (data.data) {
            setOrders((prev) => [data.data, ...prev]);
          } else {
            fetchOrders();
          }
          if (onRefreshProducts) onRefreshProducts();
          if (showToast) showToast(`Created order ${data.data?.orderId || ''}`);
        } else {
          if (showToast) showToast('Failed to create order', true);
        }
      }
      setIsOrderFormOpen(false);
      setEditingOrder(null);
    } catch (err) {
      if (showToast) showToast(`Order save failed: ${err.message}`, true);
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm(`Delete order ${orderId}?`)) return;
    try {
      await adminFetch(`/api/orders/${orderId}`, { method: 'DELETE' });
    } catch {
      // ignore
    }

    // Purge from localStorage so it never resurrects
    try {
      const localStored = JSON.parse(localStorage.getItem('lubna_orders') || '[]');
      const filteredLocal = localStored.filter(o => o.orderId !== orderId && o._id !== orderId);
      localStorage.setItem('lubna_orders', JSON.stringify(filteredLocal));
    } catch {
      // ignore
    }

    setOrders(prev => prev.filter(o => o.orderId !== orderId && o._id !== orderId));
    if (selectedOrderDetails && (selectedOrderDetails.orderId === orderId || selectedOrderDetails._id === orderId)) {
      setSelectedOrderDetails(null);
    }
    if (onRefreshProducts) onRefreshProducts();
    if (showToast) showToast(`Order ${orderId} removed`);
  };

  // Seed / Reset Catalog
  const handleSeedCatalog = async () => {
    if (!window.confirm('Reset catalog to factory default haute couture collection? This will restore original sample pieces.')) return;
    setIsSeeding(true);
    try {
      const res = await adminFetch('/api/products/seed', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        if (showToast) showToast(`Catalog refreshed: ${data.message || 'Seeded successfully'}`);
        if (onRefreshProducts) await onRefreshProducts();
        checkHealth();
      } else {
        if (showToast) showToast(data.message || 'Seed action completed', true);
      }
    } catch (err) {
      if (showToast) showToast('Error triggering catalog seed', true);
    } finally {
      setIsSeeding(false);
    }
  };

  // Toggle In-Stock
  const handleToggleStock = async (product) => {
    const updatedStatus = !product.inStock;
    try {
      const res = await adminFetch(`/api/products/${product._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inStock: updatedStatus })
      });
      if (res.ok) {
        setProducts(prev => prev.map(p => p._id === product._id ? { ...p, inStock: updatedStatus } : p));
        if (onRefreshProducts) await onRefreshProducts();
        window.dispatchEvent(new CustomEvent('lubna_catalog_updated'));
        if (showToast) showToast(`"${product.name}" marked as ${updatedStatus ? 'In Stock' : 'Out of Stock'}`);
      }
    } catch {
      setProducts(prev => prev.map(p => p._id === product._id ? { ...p, inStock: updatedStatus } : p));
      if (onRefreshProducts) await onRefreshProducts();
      window.dispatchEvent(new CustomEvent('lubna_catalog_updated'));
      if (showToast) showToast(`"${product.name}" stock updated`);
    }
  };

  // Delete Product
  const handleConfirmDeleteProduct = async (id) => {
    try {
      const res = await adminFetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setProducts(prev => prev.filter(p => p._id !== id));
        if (onRefreshProducts) await onRefreshProducts();
        window.dispatchEvent(new CustomEvent('lubna_catalog_updated'));
        if (showToast) showToast('Product removed from catalog');
      } else {
        setProducts(prev => prev.filter(p => p._id !== id));
        if (onRefreshProducts) await onRefreshProducts();
        window.dispatchEvent(new CustomEvent('lubna_catalog_updated'));
        if (showToast) showToast('Product deleted');
      }
    } catch {
      setProducts(prev => prev.filter(p => p._id !== id));
      if (onRefreshProducts) await onRefreshProducts();
      window.dispatchEvent(new CustomEvent('lubna_catalog_updated'));
      if (showToast) showToast('Product deleted');
    } finally {
      setDeletingProductId(null);
    }
  };

  // Save Product (Create or Edit)
  const handleSaveProduct = async (e, formData, isEdit) => {
    e.preventDefault();
    setIsSubmittingProduct(true);

    try {
      const endpoint = isEdit ? `/api/products/${formData._id}` : '/api/products';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await adminFetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (res.ok && data.data) {
        if (isEdit) {
          setProducts(prev => prev.map(p => p._id === formData._id ? data.data : p));
          if (showToast) showToast(`Product "${formData.name}" updated successfully`);
        } else {
          setProducts(prev => [data.data, ...prev]);
          if (showToast) showToast(`New piece "${formData.name}" added to catalog`);
        }
        if (onRefreshProducts) await onRefreshProducts();
        window.dispatchEvent(new CustomEvent('lubna_catalog_updated'));
        setEditingProduct(null);
        setIsAddModalOpen(false);
      } else {
        if (showToast) showToast(data.message || 'Error saving product', true);
      }
    } catch (err) {
      if (showToast) showToast(`Failed to save product: ${err.message}`, true);
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  // Export Orders as JSON
  const handleExportOrders = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(orders, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `lubna_orders_export_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    if (showToast) showToast('Orders exported successfully');
  };

  // Computed Metrics for Dashboard
  const metrics = useMemo(() => {
    const totalRevenue = orders.reduce((acc, o) => {
      if (o.status !== 'Cancelled') return acc + (Number(o.total) || 0);
      return acc;
    }, 0);

    const pendingOrders = orders.filter(o => o.status === 'Pending').length;
    const processingOrders = orders.filter(o => o.status === 'Processing').length;
    const shippedOrders = orders.filter(o => o.status === 'Shipped').length;
    const deliveredOrders = orders.filter(o => o.status === 'Delivered').length;

    const outOfStockCount = products.filter(p => !p.inStock || (p.stockCount !== undefined && p.stockCount <= 0)).length;
    const lowStockCount = products.filter(p => p.inStock && p.stockCount !== undefined && p.stockCount > 0 && p.stockCount <= 10).length;

    const totalPiecesSold = orders.reduce((acc, o) => {
      if (o.status !== 'Cancelled' && Array.isArray(o.items)) {
        return acc + o.items.reduce((sum, it) => sum + (it.quantity || 1), 0);
      }
      return acc;
    }, 0);

    return {
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders,
      processingOrders,
      shippedOrders,
      deliveredOrders,
      totalProducts: products.length,
      outOfStockCount,
      lowStockCount,
      totalPiecesSold
    };
  }, [orders, products]);

  // Filtered Products for Catalog tab
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchCat = productCategoryFilter === 'All' ||
        (p.category && p.category.toLowerCase() === productCategoryFilter.toLowerCase()) ||
        (p.parentCategory && p.parentCategory.toLowerCase() === productCategoryFilter.toLowerCase());

      const q = productSearch.toLowerCase().trim();
      const matchSearch = !q ||
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.productCode && p.productCode.toLowerCase().includes(q)) ||
        (p.subcategory && p.subcategory.toLowerCase().includes(q));

      return matchCat && matchSearch;
    });
  }, [products, productCategoryFilter, productSearch]);

  // Filtered Orders for Orders tab
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchStatus = orderStatusFilter === 'All' || (o.status || '').toLowerCase() === orderStatusFilter.toLowerCase();
      const q = orderSearchQuery.toLowerCase().trim();
      const matchSearch = !q ||
        (o.orderId && o.orderId.toLowerCase().includes(q)) ||
        (o.customer?.fullName && o.customer.fullName.toLowerCase().includes(q)) ||
        (o.customer?.phone && o.customer.phone.toLowerCase().includes(q)) ||
        (o.customer?.address && o.customer.address.toLowerCase().includes(q)) ||
        (o.customer?.streetAddress && o.customer.streetAddress.toLowerCase().includes(q)) ||
        (o.customer?.thana && o.customer.thana.toLowerCase().includes(q)) ||
        (o.customer?.district && o.customer.district.toLowerCase().includes(q)) ||
        (o.customer?.city && o.customer.city.toLowerCase().includes(q)) ||
        (o.customer?.division && o.customer.division.toLowerCase().includes(q));

      return matchStatus && matchSearch;
    });
  }, [orders, orderStatusFilter, orderSearchQuery]);

  // Admin & Staff panel users only (no customers)
  const allUsers = customUsers;

  const currentAdminUser = useMemo(() => {
    const uname = (authUsername || 'admin').trim().toLowerCase();
    return (
      customUsers.find((u) => (u.username || '').toLowerCase() === uname) ||
      customUsers.find((u) => u.isSystem) ||
      customUsers[0] || {
        id: 'usr-admin-1',
        name: 'Lubna Operations Lead',
        username: 'admin',
        email: 'admin@lubnakhanam.com',
        role: 'Super Admin',
        avatar: ''
      }
    );
  }, [customUsers, authUsername]);

  const filteredUsers = useMemo(() => {
    const q = userSearchQuery.trim().toLowerCase();
    return allUsers.filter((u) => {
      const matchRole = userRoleFilter === 'All' || u.role === userRoleFilter;
      const matchSearch =
        !q ||
        (u.name && u.name.toLowerCase().includes(q)) ||
        (u.username && u.username.toLowerCase().includes(q)) ||
        (u.email && u.email.toLowerCase().includes(q)) ||
        (u.phone && u.phone.toLowerCase().includes(q)) ||
        (u.role && u.role.toLowerCase().includes(q));
      return matchRole && matchSearch;
    });
  }, [allUsers, userRoleFilter, userSearchQuery]);

  const handleOpenAddUser = () => {
    setEditingUser(null);
    setNewUserForm({
      name: '',
      username: '',
      password: '',
      email: '',
      phone: '',
      role: 'Admin',
      status: 'Active',
      avatar: ''
    });
    setIsAddUserModalOpen(true);
  };

  const handleOpenEditUser = (user) => {
    setEditingUser(user);
    setNewUserForm({
      name: user.name || '',
      username: user.username || '',
      password: user.password || '',
      email: user.email === '—' ? '' : (user.email || ''),
      phone: user.phone === '—' ? '' : (user.phone || ''),
      role: user.role || 'Admin',
      status: user.status || 'Active',
      avatar: user.avatar || ''
    });
    setIsAddUserModalOpen(true);
  };

  const handleUserAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      if (showToast) showToast('Please select a valid image file', true);
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const compressed = canvas.toDataURL('image/jpeg', 0.85);
        setNewUserForm((prev) => ({ ...prev, avatar: compressed }));
      };
      img.onerror = () => {
        setNewUserForm((prev) => ({ ...prev, avatar: ev.target.result }));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const getUserInitials = (name = '') => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'U';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const handleCreateUser = (e) => {
    e.preventDefault();
    if (!newUserForm.name.trim() || newUserForm.name.trim().length < 2) {
      if (showToast) showToast('Full name must be at least 2 characters', true);
      return;
    }
    const normalizedUsername = (newUserForm.username || newUserForm.name).trim().toLowerCase().replace(/\s+/g, '');
    if (!isValidUsername(normalizedUsername)) {
      if (showToast) showToast('Username must be 3–24 letters, numbers, dots, hyphens, or underscores', true);
      return;
    }
    const duplicateUser = customUsers.find(
      (u) => (u.username || '').toLowerCase() === normalizedUsername && (!editingUser || u.id !== editingUser.id)
    );
    if (duplicateUser) {
      if (showToast) showToast(`Username "@${normalizedUsername}" is already in use`, true);
      return;
    }
    if (newUserForm.email.trim() && !isValidEmail(newUserForm.email)) {
      if (showToast) showToast('Please enter a valid email address', true);
      return;
    }
    if (newUserForm.phone.trim() && !isValidPhone(newUserForm.phone)) {
      if (showToast) showToast('Please enter a valid phone number', true);
      return;
    }
    if (!editingUser && newUserForm.password.trim().length < 6) {
      if (showToast) showToast('Password must be at least 6 characters for new users', true);
      return;
    }
    if (editingUser && newUserForm.password.trim() && newUserForm.password.trim().length < 6) {
      if (showToast) showToast('Password must be at least 6 characters', true);
      return;
    }

    if (editingUser) {
      const updated = customUsers.map((u) =>
        u.id === editingUser.id
          ? {
              ...u,
              name: newUserForm.name.trim(),
              username: (newUserForm.username || newUserForm.name).trim().toLowerCase().replace(/\s+/g, ''),
              password: newUserForm.password.trim() || u.password || '',
              email: newUserForm.email.trim() || '—',
              phone: newUserForm.phone.trim() || '—',
              role: u.isSystem ? u.role : newUserForm.role,
              status: u.isSystem ? 'Active' : newUserForm.status,
              avatar: newUserForm.avatar || ''
            }
          : u
      );
      setCustomUsers(updated);
      try {
        localStorage.setItem('lubna_admin_users', JSON.stringify(updated));
      } catch { }
      setEditingUser(null);
      setIsAddUserModalOpen(false);
      if (showToast) showToast(`Updated user "${newUserForm.name.trim()}"`);
      return;
    }

    const created = {
      id: `usr-${Date.now()}`,
      name: newUserForm.name.trim(),
      username: (newUserForm.username || newUserForm.name).trim().toLowerCase().replace(/\s+/g, ''),
      password: newUserForm.password.trim(),
      email: newUserForm.email.trim() || '—',
      phone: newUserForm.phone.trim() || '—',
      role: newUserForm.role,
      status: newUserForm.status,
      avatar: newUserForm.avatar || '',
      createdAt: new Date().toISOString()
    };

    const updated = [created, ...customUsers];
    setCustomUsers(updated);
    try {
      localStorage.setItem('lubna_admin_users', JSON.stringify(updated));
    } catch { }
    setNewUserForm({
      name: '',
      username: '',
      password: '',
      email: '',
      phone: '',
      role: 'Admin',
      status: 'Active',
      avatar: ''
    });
    setIsAddUserModalOpen(false);
    if (showToast) showToast(`Added user "${created.name}"`);
  };

  const handleToggleUserStatus = (userId) => {
    const updated = customUsers.map((u) =>
      u.id === userId && !u.isSystem
        ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' }
        : u
    );
    setCustomUsers(updated);
    try {
      localStorage.setItem('lubna_admin_users', JSON.stringify(updated));
    } catch { }
  };

  const handleDeleteUser = (userId) => {
    const updated = customUsers.filter((u) => u.id !== userId);
    setCustomUsers(updated);
    try {
      localStorage.setItem('lubna_admin_users', JSON.stringify(updated));
    } catch { }
    if (showToast) showToast('User removed from directory');
  };

  // Payment Collection derived list & handlers
  const paymentRows = useMemo(() => {
    const orderRows = orders
      .filter((order) => !hiddenPaymentIds.includes(order.orderId || order._id))
      .map((order) => {
        const id = order.orderId || order._id;
        const saved = paymentRecords[id];
        const total = saved?.total !== undefined ? Number(saved.total) : Number(order.total || 0);
        const defaultStatus = order.status === 'Delivered' ? 'Paid' : 'Unpaid';
        const paymentStatus = saved?.status || defaultStatus;
        const collected =
          saved?.collected !== undefined
            ? Number(saved.collected)
            : paymentStatus === 'Paid'
              ? total
              : 0;
        const due = paymentStatus === 'Refunded' ? 0 : Math.max(0, total - collected);

        return {
          id,
          order,
          isManual: false,
          date: saved?.date || order.date || (order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Recent'),
          customerName: saved?.customerName || order.customer?.fullName || 'Client',
          phone: saved?.phone || order.customer?.phone || '—',
          method: (saved?.method || order.customer?.paymentMethod || 'COD').toUpperCase(),
          paymentNumber: saved?.paymentNumber || order.customer?.paymentSenderNumber || '—',
          transactionId: saved?.transactionId || order.customer?.paymentTransactionId || '—',
          total,
          collected,
          due,
          paymentStatus
        };
      });

    const manualRows = manualPayments.map((mp) => {
      const total = Number(mp.total || 0);
      const paymentStatus = mp.status || 'Paid';
      const collected =
        mp.collected !== undefined && mp.collected !== ''
          ? Number(mp.collected)
          : paymentStatus === 'Paid'
            ? total
            : 0;
      const due = paymentStatus === 'Refunded' ? 0 : Math.max(0, total - collected);

      return {
        id: mp.id,
        order: null,
        isManual: true,
        date: mp.date || 'Recent',
        customerName: mp.customerName || 'Client',
        phone: mp.phone || '—',
        method: (mp.method || 'COD').toUpperCase(),
        paymentNumber: mp.paymentNumber || '—',
        transactionId: mp.transactionId || '—',
        total,
        collected,
        due,
        paymentStatus
      };
    });

    return [...manualRows, ...orderRows];
  }, [orders, paymentRecords, manualPayments, hiddenPaymentIds]);

  const filteredPaymentRows = useMemo(() => {
    const q = paymentSearchQuery.trim().toLowerCase();
    return paymentRows.filter((row) => {
      const matchStatus = paymentStatusFilter === 'All' || row.paymentStatus === paymentStatusFilter;
      const matchSearch =
        !q ||
        (row.id && row.id.toLowerCase().includes(q)) ||
        (row.customerName && row.customerName.toLowerCase().includes(q)) ||
        (row.phone && row.phone.toLowerCase().includes(q)) ||
        (row.method && row.method.toLowerCase().includes(q)) ||
        (row.paymentNumber && row.paymentNumber.toLowerCase().includes(q)) ||
        (row.transactionId && row.transactionId.toLowerCase().includes(q)) ||
        (row.paymentStatus && row.paymentStatus.toLowerCase().includes(q));
      return matchStatus && matchSearch;
    });
  }, [paymentRows, paymentStatusFilter, paymentSearchQuery]);

  const paymentStats = useMemo(() => {
    const totalCollected = paymentRows.reduce((sum, r) => sum + (r.paymentStatus === 'Refunded' ? 0 : r.collected), 0);
    const totalDue = paymentRows.reduce((sum, r) => sum + r.due, 0);
    const paidCount = paymentRows.filter((r) => r.paymentStatus === 'Paid').length;
    const unpaidCount = paymentRows.filter((r) => r.paymentStatus === 'Unpaid' || r.paymentStatus === 'Partial').length;
    return { totalCollected, totalDue, paidCount, unpaidCount };
  }, [paymentRows]);

  const handleUpdatePaymentStatus = (row, nextStatus) => {
    const collected =
      nextStatus === 'Paid'
        ? row.total
        : nextStatus === 'Partial'
          ? Math.round(row.total / 2)
          : 0;

    if (row.isManual) {
      const nextManual = manualPayments.map((mp) =>
        mp.id === row.id ? { ...mp, status: nextStatus, collected } : mp
      );
      setManualPayments(nextManual);
      try {
        localStorage.setItem('lubna_manual_payments', JSON.stringify(nextManual));
      } catch { }
      if (showToast) showToast(`Payment ${row.id} marked as ${nextStatus}`);
      return;
    }

    const nextRecords = {
      ...paymentRecords,
      [row.id]: {
        status: nextStatus,
        collected,
        updatedAt: new Date().toISOString()
      }
    };
    setPaymentRecords(nextRecords);
    try {
      localStorage.setItem('lubna_payment_collections', JSON.stringify(nextRecords));
    } catch { }
    if (showToast) showToast(`Payment for ${row.id} marked as ${nextStatus}`);
  };

  const handleSelectOrderForPayment = (order) => {
    const refId = order.orderId || order._id;
    const rawMethod = (order.customer?.paymentMethod || 'COD').toLowerCase();
    const mappedMethod =
      rawMethod === 'bkash'
        ? 'bKash'
        : rawMethod === 'nagad'
          ? 'Nagad'
          : rawMethod === 'card'
            ? 'Card'
            : rawMethod === 'bank' || rawMethod === 'bank transfer'
              ? 'Bank Transfer'
              : rawMethod === 'cash'
                ? 'Cash'
                : 'COD';

    setNewPaymentForm((prev) => ({
      ...prev,
      orderRef: refId,
      customerName: order.customer?.fullName || prev.customerName,
      phone: order.customer?.phone || prev.phone,
      method: mappedMethod,
      total: String(order.total || ''),
      collected: prev.status === 'Paid' ? String(order.total || '') : prev.collected
    }));
    setOrderRefSearch('');
    setIsOrderRefDropdownOpen(false);
  };

  const handleOpenAddPayment = () => {
    setEditingPaymentRow(null);
    setNewPaymentForm({
      orderRef: '',
      customerName: '',
      phone: '',
      method: 'COD',
      total: '',
      collected: '',
      status: 'Paid',
      date: new Date().toISOString().slice(0, 10)
    });
    setIsOrderRefDropdownOpen(false);
    setIsAddPaymentModalOpen(true);
  };

  const handleOpenEditPayment = (row) => {
    const rawMethod = (row.method || 'COD').toLowerCase();
    const mappedMethod =
      rawMethod === 'bkash'
        ? 'bKash'
        : rawMethod === 'nagad'
          ? 'Nagad'
          : rawMethod === 'card'
            ? 'Card'
            : rawMethod === 'bank transfer'
              ? 'Bank Transfer'
              : rawMethod === 'cash'
                ? 'Cash'
                : 'COD';

    setEditingPaymentRow(row);
    setNewPaymentForm({
      orderRef: row.id || '',
      customerName: row.customerName || '',
      phone: row.phone === '—' ? '' : (row.phone || ''),
      method: mappedMethod,
      total: String(row.total || ''),
      collected: String(row.collected || 0),
      status: row.paymentStatus || 'Paid',
      date: new Date().toISOString().slice(0, 10)
    });
    setIsOrderRefDropdownOpen(false);
    setIsAddPaymentModalOpen(true);
  };

  const handleDeletePaymentRow = (row) => {
    if (!window.confirm(`Remove payment record ${row.id}?`)) return;
    if (row.isManual) {
      handleDeleteManualPayment(row.id);
      return;
    }
    const nextHidden = [...hiddenPaymentIds, row.id];
    setHiddenPaymentIds(nextHidden);
    try {
      localStorage.setItem('lubna_hidden_payments', JSON.stringify(nextHidden));
    } catch { }
    if (showToast) showToast(`Removed payment record ${row.id}`);
  };

  const handleCreateManualPayment = (e) => {
    e.preventDefault();
    const totalNum = Number(newPaymentForm.total);
    if (!newPaymentForm.customerName.trim() || newPaymentForm.customerName.trim().length < 2) {
      if (showToast) showToast('Customer name must be at least 2 characters', true);
      return;
    }
    if (newPaymentForm.phone.trim() && !isValidPhone(newPaymentForm.phone)) {
      if (showToast) showToast('Enter a valid phone number', true);
      return;
    }
    if (Number.isNaN(totalNum) || totalNum <= 0) {
      if (showToast) showToast('Total amount must be greater than 0', true);
      return;
    }
    if (newPaymentForm.status === 'Partial') {
      const partialVal = Number(newPaymentForm.collected);
      if (Number.isNaN(partialVal) || partialVal <= 0 || partialVal >= totalNum) {
        if (showToast) showToast(`Partial collected amount must be between 1 and ${totalNum - 1}`, true);
        return;
      }
    }

    const status = newPaymentForm.status || 'Paid';
    const collectedNum =
      status === 'Paid'
        ? totalNum
        : status === 'Partial'
          ? Math.min(totalNum, Math.max(0, Number(newPaymentForm.collected) || 0))
          : 0;

    const formattedDate = newPaymentForm.date
      ? new Date(newPaymentForm.date).toLocaleDateString()
      : new Date().toLocaleDateString();

    // If editing an existing manual payment row
    if (editingPaymentRow?.isManual) {
      const nextManual = manualPayments.map((mp) =>
        mp.id === editingPaymentRow.id
          ? {
              ...mp,
              id: newPaymentForm.orderRef.trim() || mp.id,
              customerName: newPaymentForm.customerName.trim(),
              phone: newPaymentForm.phone.trim() || '—',
              method: newPaymentForm.method || 'COD',
              total: totalNum,
              collected: collectedNum,
              status,
              date: formattedDate
            }
          : mp
      );
      setManualPayments(nextManual);
      try {
        localStorage.setItem('lubna_manual_payments', JSON.stringify(nextManual));
      } catch { }
      setEditingPaymentRow(null);
      setIsAddPaymentModalOpen(false);
      setIsOrderRefDropdownOpen(false);
      if (showToast) showToast(`Updated payment ${editingPaymentRow.id}`);
      return;
    }

    const refId = newPaymentForm.orderRef.trim();
    const matchedOrder = refId
      ? orders.find((o) => (o.orderId || o._id) === refId)
      : null;

    if (matchedOrder || (editingPaymentRow && !editingPaymentRow.isManual)) {
      const id = matchedOrder ? (matchedOrder.orderId || matchedOrder._id) : editingPaymentRow.id;
      const nextRecords = {
        ...paymentRecords,
        [id]: {
          status,
          collected: collectedNum,
          total: totalNum,
          method: newPaymentForm.method || 'COD',
          customerName: newPaymentForm.customerName.trim(),
          phone: newPaymentForm.phone.trim() || '—',
          date: formattedDate,
          updatedAt: new Date().toISOString()
        }
      };
      setPaymentRecords(nextRecords);
      try {
        localStorage.setItem('lubna_payment_collections', JSON.stringify(nextRecords));
      } catch { }
      setEditingPaymentRow(null);
      setIsAddPaymentModalOpen(false);
      setIsOrderRefDropdownOpen(false);
      if (showToast) showToast(`Updated payment collection for ${id}`);
      return;
    }

    const entry = {
      id: refId || `PAY-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
      customerName: newPaymentForm.customerName.trim(),
      phone: newPaymentForm.phone.trim() || '—',
      method: newPaymentForm.method || 'COD',
      total: totalNum,
      collected: collectedNum,
      status,
      date: formattedDate
    };

    const nextManual = [entry, ...manualPayments];
    setManualPayments(nextManual);
    try {
      localStorage.setItem('lubna_manual_payments', JSON.stringify(nextManual));
    } catch { }

    setNewPaymentForm({
      orderRef: '',
      customerName: '',
      phone: '',
      method: 'COD',
      total: '',
      collected: '',
      status: 'Paid',
      date: new Date().toISOString().slice(0, 10)
    });
    setEditingPaymentRow(null);
    setIsAddPaymentModalOpen(false);
    setIsOrderRefDropdownOpen(false);
    if (showToast) showToast(`Recorded payment ${entry.id}`);
  };

  const handleDeleteManualPayment = (paymentId) => {
    const nextManual = manualPayments.filter((mp) => mp.id !== paymentId);
    setManualPayments(nextManual);
    try {
      localStorage.setItem('lubna_manual_payments', JSON.stringify(nextManual));
    } catch { }
    if (showToast) showToast(`Removed payment ${paymentId}`);
  };

  const handleExportPayments = () => {
    const blob = new Blob([JSON.stringify(paymentRows, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lubna-payment-collections-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    if (showToast) showToast('Exported payment collection report');
  };

  // -------------------------------------------------------------
  // Render Gatekeeper (Login screen if unauthenticated)
  // -------------------------------------------------------------
  if (!isAuthenticated) {
    return (
      <div className={`admin-gatekeeper-backdrop ${adminTheme === 'light' ? 'admin-theme-light' : 'admin-theme-dark'}`}>
        <div className="admin-gatekeeper-card">
          <div className="admin-gatekeeper-header">
            <div className="admin-gatekeeper-logo-wrap">
              <img src={logoImg} alt="Lubna Logo" className="admin-gatekeeper-logo" />
            </div>
            <span className="admin-badge-gold">
              <ShieldCheck size={14} /> {setupRequired ? 'First-Time Admin Setup' : 'Haute Couture Administration'}
            </span>
            <h1 className="admin-gatekeeper-title">
              {setupRequired ? 'Create Super Admin Account' : 'Lubna Khanam Control Center'}
            </h1>
            <p className="admin-gatekeeper-subtitle">
              {setupRequired
                ? 'Set your private User ID and Password once. Initial setup locks permanently after completion.'
                : 'Sign in with management credentials to oversee orders, stock catalog, and boutique metrics.'}
            </p>
          </div>

          {isCheckingAuthStatus ? (
            <div style={{ textAlign: 'center', padding: '2rem 0', opacity: 0.75 }}>
              <RefreshCw size={22} className="animate-spin" style={{ margin: '0 auto 0.6rem', display: 'block' }} />
              <span>Verifying security status...</span>
            </div>
          ) : setupRequired ? (
            <form onSubmit={handleFirstTimeSetup} className="admin-gatekeeper-form">
              {authError && (
                <div className="admin-login-error">
                  <AlertTriangle size={15} />
                  <span>{authError}</span>
                </div>
              )}

              <div className="admin-form-group">
                <label className="admin-form-label">Full Name *</label>
                <input
                  type="text"
                  className="admin-form-input"
                  value={setupFullName}
                  onChange={e => setSetupFullName(e.target.value)}
                  placeholder="e.g. Lubna Khanam"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-form-label">User ID *</label>
                <input
                  type="text"
                  className="admin-form-input"
                  value={authUsername}
                  onChange={e => setAuthUsername(e.target.value)}
                  placeholder="Choose a unique User ID"
                  autoComplete="username"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-form-label">Password * (min 6 characters)</label>
                <input
                  type="password"
                  className="admin-form-input"
                  value={authPassword}
                  onChange={e => setAuthPassword(e.target.value)}
                  placeholder="Create strong password"
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-form-label">Confirm Password *</label>
                <input
                  type="password"
                  className="admin-form-input"
                  value={setupConfirmPassword}
                  onChange={e => setSetupConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  autoComplete="new-password"
                  required
                />
              </div>

              <button type="submit" className="admin-btn-primary" disabled={isSubmittingAuth}>
                <ShieldCheck size={16} /> {isSubmittingAuth ? 'Creating Account...' : 'Complete One-Time Setup'}
              </button>

              <button
                type="button"
                className="admin-btn-return"
                onClick={onReturnToShop}
              >
                <ArrowLeft size={16} /> Return to Boutique Storefront
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="admin-gatekeeper-form">
              {authError && (
                <div className="admin-login-error">
                  <AlertTriangle size={15} />
                  <span>{authError}</span>
                </div>
              )}

              <div className="admin-form-group">
                <label className="admin-form-label">User ID</label>
                <input
                  type="text"
                  className="admin-form-input"
                  value={authUsername}
                  onChange={e => setAuthUsername(e.target.value)}
                  placeholder="Enter User ID"
                  autoComplete="username"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-form-label">Password</label>
                <input
                  type="password"
                  className="admin-form-input"
                  value={authPassword}
                  onChange={e => setAuthPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                />
              </div>

              <button type="submit" className="admin-btn-primary" disabled={isSubmittingAuth}>
                <Lock size={16} /> {isSubmittingAuth ? 'Signing In...' : 'Sign In to Dashboard'}
              </button>

              <button
                type="button"
                className="admin-btn-return"
                onClick={onReturnToShop}
              >
                <ArrowLeft size={16} /> Return to Boutique Storefront
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // Render Authenticated Admin Dashboard
  // -------------------------------------------------------------
  return (
    <div className={`admin-app-layout ${adminTheme === 'light' ? 'admin-theme-light' : 'admin-theme-dark'}`}>
      {/* Top Luxury Admin Navigation Bar */}
      <header className="admin-topbar">
        <div className="admin-topbar-left">
          <button
            type="button"
            className="admin-mobile-menu-btn"
            onClick={() => setIsMobileSidebarOpen((prev) => !prev)}
            aria-label={isMobileSidebarOpen ? 'Close admin navigation' : 'Open admin navigation'}
            aria-expanded={isMobileSidebarOpen}
          >
            {isMobileSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="admin-brand-cluster">
            <img src={logoImg} alt="Lubna Logo" className="admin-brand-icon" />
            <div className="admin-brand-meta">
              <span className="admin-brand-name gold-gradient-text">LUBNA KHANAM</span>
              <span className="admin-brand-tagline">Executive Management Suite</span>
            </div>
          </div>
        </div>

        {/* Right Side: Admin Profile Button & Menu */}
        <div className="admin-topbar-right" ref={profileMenuRef}>
          <button
            type="button"
            className={`admin-profile-trigger ${isProfileMenuOpen ? 'open' : ''}`}
            onClick={() => setIsProfileMenuOpen((prev) => !prev)}
            aria-label="Admin Profile Menu"
            aria-expanded={isProfileMenuOpen}
          >
            {currentAdminUser.avatar ? (
              <img
                src={currentAdminUser.avatar}
                alt={currentAdminUser.name}
                className="admin-profile-avatar"
              />
            ) : (
              <span className="admin-profile-avatar-fallback">
                {getUserInitials(currentAdminUser.name)}
              </span>
            )}
            <div className="admin-profile-expand">
              <div className="admin-profile-expand-inner">
                <div className="admin-profile-meta">
                  <span className="admin-profile-name">{currentAdminUser.name}</span>
                  <span className="admin-profile-role">{currentAdminUser.role}</span>
                </div>
                <ChevronDown size={15} className={`admin-profile-chevron ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
              </div>
            </div>
          </button>

          {isProfileMenuOpen && (
            <div className="admin-profile-dropdown" role="menu">
              <div className="admin-profile-dropdown-header">
                <span className="admin-profile-dropdown-name">{currentAdminUser.name}</span>
                <span className="admin-profile-dropdown-email">
                  @{currentAdminUser.username || 'admin'} • {currentAdminUser.email}
                </span>
              </div>

              <div className="admin-profile-dropdown-divider" />

              <button
                type="button"
                role="menuitem"
                className="admin-profile-dropdown-item"
                onClick={() => {
                  setIsProfileMenuOpen(false);
                  handleOpenEditUser(currentAdminUser);
                }}
              >
                <Edit2 size={15} />
                <span>Edit Profile</span>
              </button>

              <button
                type="button"
                role="menuitem"
                className="admin-profile-dropdown-item"
                onClick={() => {
                  setIsProfileMenuOpen(false);
                  setActiveTab('users');
                }}
              >
                <Users size={15} />
                <span>Manage Users</span>
              </button>

              <button
                type="button"
                role="menuitem"
                className="admin-profile-dropdown-item"
                onClick={() => {
                  handleToggleAdminTheme();
                }}
              >
                {adminTheme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
                <span>{adminTheme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}</span>
              </button>

              <div className="admin-profile-dropdown-divider" />

              <button
                type="button"
                role="menuitem"
                className="admin-profile-dropdown-item danger"
                onClick={() => {
                  setIsProfileMenuOpen(false);
                  handleLogout();
                }}
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Admin Workspace Body: Left Auto-Hide Sidebar + Main Content */}
      <div className="admin-body-shell sidebar-autohide">
        {isMobileSidebarOpen && (
          <div
            className="admin-sidebar-backdrop"
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
        <aside className={`admin-sidebar ${isMobileSidebarOpen ? 'mobile-open' : ''}`} aria-label="Admin Navigation">
          <div className="admin-sidebar-mobile-header">
            <div className="admin-sidebar-mobile-brand">
              <img src={logoImg} alt="Lubna Logo" className="admin-brand-icon" />
              <span className="admin-brand-name gold-gradient-text">ADMIN MENU</span>
            </div>
            <button
              type="button"
              className="admin-sidebar-mobile-close"
              onClick={() => setIsMobileSidebarOpen(false)}
              aria-label="Close admin menu"
            >
              <X size={18} />
            </button>
          </div>
          <nav className="admin-sidebar-nav">
            <button
              className={`admin-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('overview');
                setIsMobileSidebarOpen(false);
              }}
              aria-label="Overview"
            >
              <LayoutDashboard size={18} className="admin-nav-icon" />
              <span className="admin-nav-text">Overview</span>
            </button>

            <button
              className={`admin-tab-btn ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('products');
                setIsMobileSidebarOpen(false);
                if (onRefreshProducts) onRefreshProducts();
              }}
              aria-label="Products"
            >
              <Package size={18} className="admin-nav-icon" />
              <span className="admin-nav-text">Products</span>
              <span className="admin-tab-counter">{products.length}</span>
            </button>

            <button
              className={`admin-tab-btn ${activeTab === 'categories' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('categories');
                setIsMobileSidebarOpen(false);
              }}
              aria-label="Category"
            >
              <Layers size={18} className="admin-nav-icon" />
              <span className="admin-nav-text">Category</span>
              <span className="admin-tab-counter">{categoryTree.length}</span>
            </button>

            <button
              className={`admin-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('orders');
                setIsMobileSidebarOpen(false);
                fetchOrders();
              }}
              aria-label="Orders"
            >
              <ShoppingBag size={18} className="admin-nav-icon" />
              <span className="admin-nav-text">Orders</span>
              {metrics.pendingOrders > 0 && (
                <span className="admin-tab-counter alert">{metrics.pendingOrders}</span>
              )}
            </button>

            <button
              className={`admin-tab-btn ${activeTab === 'payments' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('payments');
                setIsMobileSidebarOpen(false);
                fetchOrders();
              }}
              aria-label="Payment Collection"
            >
              <CreditCard size={18} className="admin-nav-icon" />
              <span className="admin-nav-text">Payment Collection</span>
              {paymentStats.unpaidCount > 0 && (
                <span className="admin-tab-counter">{paymentStats.unpaidCount}</span>
              )}
            </button>

            <button
              className={`admin-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('users');
                setIsMobileSidebarOpen(false);
              }}
              aria-label="User's"
            >
              <Users size={18} className="admin-nav-icon" />
              <span className="admin-nav-text">User's</span>
              <span className="admin-tab-counter">{allUsers.length}</span>
            </button>

            <button
              className={`admin-tab-btn ${activeTab === 'media' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('media');
                setIsMobileSidebarOpen(false);
              }}
              aria-label="Media & Banners"
            >
              <ImageIcon size={18} className="admin-nav-icon" />
              <span className="admin-nav-text">Media & Banners</span>
            </button>

            <button
              className={`admin-tab-btn ${activeTab === 'system' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('system');
                setIsMobileSidebarOpen(false);
              }}
              aria-label="System & DB"
            >
              <Database size={18} className="admin-nav-icon" />
              <span className="admin-nav-text">System & DB</span>
            </button>
          </nav>

          {/* Bottom Sidebar Actions: Theme Toggle + Sign Out */}
          <div className="admin-sidebar-footer">
            <button
              type="button"
              className="admin-sidebar-action-btn admin-sidebar-theme-btn"
              onClick={handleToggleAdminTheme}
              title={adminTheme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              aria-label={adminTheme === 'light' ? 'Switch Admin Panel to Dark Mode' : 'Switch Admin Panel to Light Mode'}
            >
              {adminTheme === 'light' ? (
                <Moon key="moon" size={18} className="admin-nav-icon admin-theme-icon" />
              ) : (
                <Sun key="sun" size={18} className="admin-nav-icon admin-theme-icon" />
              )}
              <span className="admin-nav-text">
                {adminTheme === 'light' ? 'Dark Mode' : 'Light Mode'}
              </span>
            </button>

            <button
              type="button"
              className="admin-sidebar-action-btn admin-sidebar-logout-btn"
              onClick={() => {
                setIsMobileSidebarOpen(false);
                handleLogout();
              }}
              title="Sign out of Admin Session"
              aria-label="Sign Out"
            >
              <LogOut size={18} className="admin-nav-icon" />
              <span className="admin-nav-text">Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Admin Workspace Area */}
        <main className="admin-main-container">
          {/* ========================================================= */}
          {/* TAB 1: OVERVIEW & ANALYTICS                               */}
          {/* ========================================================= */}
          {activeTab === 'overview' && (
            <section className="admin-overview-section">
              {/* Greeting & Quick Action Banner */}
              <div className="admin-welcome-banner">
                <div className="admin-welcome-text">
                  <span className="admin-greeting-chip">Atelier Status: Operational</span>
                  <h2 className="admin-welcome-title">Welcome, Lubna Operations Lead</h2>
                  <p className="admin-welcome-desc">
                    Real-time visibility over haute couture clientele orders, fulfillment dispatches, and boutique inventory.
                  </p>
                </div>

                <div className="admin-welcome-actions">
                  <button
                    className="admin-action-btn gold"
                    onClick={() => setIsAddModalOpen(true)}
                  >
                    <Plus size={16} /> Add New Piece
                  </button>
                  <button
                    className="admin-action-btn secondary"
                    onClick={() => setActiveTab('orders')}
                  >
                    <ShoppingBag size={16} /> Review Orders
                  </button>
                </div>
              </div>

              {/* KPI Cards Row */}
              <div className="admin-kpi-grid">
                <div className="admin-kpi-card gold-border">
                  <div className="admin-kpi-header">
                    <span className="admin-kpi-title">Gross Revenue</span>
                    <span className="admin-kpi-icon-wrap gold">
                      <DollarSign size={20} />
                    </span>
                  </div>
                  <div className="admin-kpi-value gold-gradient-text">
                    BDT {paymentStats.totalCollected.toLocaleString()}
                  </div>
                  <div className="admin-kpi-footnote">
                    <TrendingUp size={13} className="text-success" />
                    <span>
                      Collected from {paymentStats.paidCount} settled {paymentStats.paidCount === 1 ? 'order' : 'orders'}
                    </span>
                  </div>
                </div>

                <div
                  className="admin-kpi-card admin-kpi-clickable"
                  onClick={() => setActiveTab('payments')}
                  title="Open Payment Collection"
                >
                  <div className="admin-kpi-header">
                    <span className="admin-kpi-title">Payment Collection</span>
                    <span className="admin-kpi-icon-wrap emerald">
                      <CreditCard size={20} />
                    </span>
                  </div>
                  <div className="admin-kpi-value">
                    BDT {paymentStats.totalDue.toLocaleString()} <span className="kpi-unit">due</span>
                  </div>
                  <div className="admin-kpi-footnote">
                    <span className="kpi-pill processing">{paymentStats.paidCount} Paid</span>
                    <span className="kpi-pill pending">{paymentStats.unpaidCount} Unpaid</span>
                  </div>
                </div>

                <div className="admin-kpi-card">
                  <div className="admin-kpi-header">
                    <span className="admin-kpi-title">Active Orders</span>
                    <span className="admin-kpi-icon-wrap emerald">
                      <ShoppingBag size={20} />
                    </span>
                  </div>
                  <div className="admin-kpi-value">
                    {metrics.totalOrders}
                  </div>
                  <div className="admin-kpi-footnote">
                    <span className="kpi-pill pending">{metrics.pendingOrders} Pending</span>
                    <span className="kpi-pill processing">{metrics.processingOrders} Processing</span>
                    <span className="kpi-pill shipped">{metrics.shippedOrders} Shipped</span>
                  </div>
                </div>

                <div className="admin-kpi-card">
                  <div className="admin-kpi-header">
                    <span className="admin-kpi-title">Catalog Inventory</span>
                    <span className="admin-kpi-icon-wrap indigo">
                      <Package size={20} />
                    </span>
                  </div>
                  <div className="admin-kpi-value">
                    {metrics.totalProducts} <span className="kpi-unit">styles</span>
                  </div>
                  <div className="admin-kpi-footnote">
                    {metrics.outOfStockCount > 0 ? (
                      <span className="text-warning">
                        <AlertTriangle size={13} /> {metrics.outOfStockCount} pieces out of stock
                      </span>
                    ) : (
                      <span className="text-success">
                        <CheckCircle2 size={13} /> All collection pieces in stock
                      </span>
                    )}
                  </div>
                </div>

                <div className="admin-kpi-card">
                  <div className="admin-kpi-header">
                    <span className="admin-kpi-title">Garments Dispatched</span>
                    <span className="admin-kpi-icon-wrap purple">
                      <Truck size={20} />
                    </span>
                  </div>
                  <div className="admin-kpi-value">
                    {metrics.totalPiecesSold} <span className="kpi-unit">garments</span>
                  </div>
                  <div className="admin-kpi-footnote">
                    <Truck size={13} className="text-gold" />
                    <span>Nationwide courier delivery</span>
                  </div>
                </div>
              </div>

              {/* Split Grid: Recent Orders Feed + Inventory Health */}
              <div className="admin-split-grid">
                {/* Left: Recent Customer Orders */}
                <div className="admin-panel-card">
                  <div className="admin-panel-header">
                    <div>
                      <h3 className="admin-panel-title">Recent Patron Orders</h3>
                      <p className="admin-panel-subtitle">Latest haute couture orders placed via web and phone</p>
                    </div>
                    <button
                      className="admin-link-btn"
                      onClick={() => setActiveTab('orders')}
                    >
                      View All ({orders.length})
                    </button>
                  </div>

                  <div className="admin-recent-orders-list">
                    {orders.slice(0, 5).map(order => (
                      <div
                        key={order.orderId || order._id}
                        className="admin-recent-order-item"
                        onClick={() => setSelectedOrderDetails(order)}
                      >
                        <div className="recent-order-info">
                          <div className="recent-order-top">
                            <span className="recent-order-id">{order.orderId}</span>
                            <span className={`admin-status-badge ${order.status?.toLowerCase()}`}>
                              {order.status || 'Pending'}
                            </span>
                          </div>
                          <div className="recent-order-customer">
                            <strong>{order.customer?.fullName || 'Client'}</strong>
                            <span className="recent-order-dot">•</span>
                            {(() => {
                              const addr = formatCustomerAddress(order.customer);
                              return (
                                <span title={addr.full} className="recent-order-address-snip">
                                  {addr.location}
                                </span>
                              );
                            })()}
                            <span className="recent-order-dot">•</span>
                            <span className="recent-order-items-count">
                              {order.items?.length || 1} {order.items?.length === 1 ? 'item' : 'items'}
                            </span>
                          </div>
                        </div>

                        <div className="recent-order-meta">
                          <span className="recent-order-price">BDT {Number(order.total || 0).toLocaleString()}</span>
                          <span className="recent-order-payment">{order.customer?.paymentMethod?.toUpperCase() || 'COD'}</span>
                        </div>
                      </div>
                    ))}

                    {orders.length === 0 && (
                      <div className="admin-empty-state">
                        <ShoppingBag size={32} className="admin-empty-icon" />
                        <p>No customer orders placed yet</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Low Stock / Featured Highlights */}
                <div className="admin-panel-card">
                  <div className="admin-panel-header">
                    <div>
                      <h3 className="admin-panel-title">Inventory Alerts</h3>
                      <p className="admin-panel-subtitle">Pieces requiring restocking or review</p>
                    </div>
                    <button
                      className="admin-link-btn"
                      onClick={() => setActiveTab('products')}
                    >
                      Manage Catalog
                    </button>
                  </div>

                  <div className="admin-inventory-alerts-list">
                    {products.filter(p => !p.inStock || (p.stockCount !== undefined && p.stockCount <= 10)).slice(0, 5).map(prod => (
                      <div key={prod._id} className="admin-stock-alert-item">
                        <img src={prod.image} alt={prod.name} className="admin-stock-thumb" />
                        <div className="admin-stock-info">
                          <span className="admin-stock-name">{prod.name}</span>
                          <span className="admin-stock-code">{prod.productCode || prod.category}</span>
                        </div>
                        <div className="admin-stock-status">
                          {!prod.inStock ? (
                            <span className="stock-badge out">Out of Stock</span>
                          ) : (
                            <span className="stock-badge low">Only {prod.stockCount} left</span>
                          )}
                          <button
                            className="admin-mini-btn"
                            onClick={() => setEditingProduct(prod)}
                          >
                            Update
                          </button>
                        </div>
                      </div>
                    ))}

                    {products.filter(p => !p.inStock || (p.stockCount !== undefined && p.stockCount <= 10)).length === 0 && (
                      <div className="admin-empty-state-success">
                        <CheckCircle2 size={36} color="#10b981" />
                        <h4>All Products Well Stocked</h4>
                        <p>No critical stock alerts at this time.</p>
                      </div>
                    )}
                  </div>

                  {/* Quick Courier & Delivery Coverage */}
                  <div className="admin-port-card">
                    <div className="admin-port-header">
                      <Truck size={18} color="#facc15" />
                      <span>Courier & Delivery Coverage</span>
                    </div>
                    <p className="admin-port-text">
                      Express home delivery inside Dhaka (24–48h) & nationwide courier coverage across all 64 districts.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ========================================================= */}
          {/* TAB 2: PRODUCT CATALOG MANAGEMENT                        */}
          {/* ========================================================= */}
          {activeTab === 'products' && (
            <section className="admin-products-section">
              <div className="admin-users-top-bar">
                <div className="admin-users-top-left">
                  <h2 className="admin-section-title">Catalog & Inventory Management</h2>
                  <p className="admin-section-subtitle">
                    Manage dresses, kaftans, abayas, and accessories displayed on the boutique shop.
                  </p>
                </div>

                {/* Centered Search Bar */}
                <div className="admin-users-top-center">
                  <div className="admin-search-wrapper" style={{ width: '100%', maxWidth: '460px' }}>
                    <Search size={16} className="admin-search-icon" />
                    <input
                      type="text"
                      placeholder="Search by piece title, product code, subcategory..."
                      value={productSearch}
                      onChange={e => setProductSearch(e.target.value)}
                      className="admin-search-input"
                    />
                    {productSearch && (
                      <button type="button" className="admin-clear-search-btn" onClick={() => setProductSearch('')}>
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Right: Filter Dropdown + Refresh + Add New Garment */}
                <div className="admin-users-top-right">
                  <div className="admin-filter-dropdown-wrap" ref={productFilterRef}>
                    <button
                      type="button"
                      className={`admin-btn-secondary admin-filter-trigger-btn ${productCategoryFilter !== 'All' ? 'has-filter' : ''}`}
                      onClick={() => setIsProductFilterOpen((prev) => !prev)}
                    >
                      <Filter size={15} />
                      <span>{productCategoryFilter === 'All' ? 'Filter' : productCategoryFilter}</span>
                      <ChevronDown size={14} className={isProductFilterOpen ? 'rotate-180' : ''} />
                    </button>

                    {isProductFilterOpen && (
                      <div className="admin-filter-dropdown-menu" role="menu">
                        <button
                          type="button"
                          role="menuitem"
                          className={`admin-filter-dropdown-item ${productCategoryFilter === 'All' ? 'active' : ''}`}
                          onClick={() => {
                            setProductCategoryFilter('All');
                            setIsProductFilterOpen(false);
                          }}
                        >
                          <span>All ({products.length})</span>
                          {productCategoryFilter === 'All' && <Check size={14} />}
                        </button>
                        {categoryTree.map(cat => {
                          const catLabel = cat.shortName || cat.name;
                          const isActive = productCategoryFilter.toLowerCase() === catLabel.toLowerCase() || productCategoryFilter.toLowerCase() === cat.name.toLowerCase();
                          return (
                            <button
                              key={cat.id || cat.name}
                              type="button"
                              role="menuitem"
                              className={`admin-filter-dropdown-item ${isActive ? 'active' : ''}`}
                              onClick={() => {
                                setProductCategoryFilter(catLabel);
                                setIsProductFilterOpen(false);
                              }}
                            >
                              <span>{catLabel}</span>
                              {isActive && <Check size={14} />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <button
                    className="admin-action-btn gold"
                    onClick={() => setIsAddModalOpen(true)}
                  >
                    <Plus size={16} /> Add New Garment
                  </button>
                </div>
              </div>

              {/* Products Table (Single-line per cell) */}
              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Piece</th>
                      <th>Code</th>
                      <th>Category</th>
                      <th>Subcategory</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Status</th>
                      <th>Badge</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map(prod => {
                      const rowKey = `prod-${prod._id}`;
                      const isExpanded = !!expandedMobileRows[rowKey];
                      return (
                      <tr key={prod._id} className={`${!prod.inStock ? 'row-out-of-stock' : ''} ${isExpanded ? 'mobile-expanded' : ''}`}>
                        <td
                          data-label="Piece"
                          className="admin-cell-primary"
                          style={{ whiteSpace: 'nowrap' }}
                          onClick={() => toggleMobileRow(rowKey)}
                        >
                          <div className="admin-product-cell">
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="admin-table-thumb"
                              onError={(e) => {
                                e.target.src = 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&auto=format&fit=crop&q=80';
                              }}
                            />
                            <span className="admin-table-prod-name">{prod.name}</span>
                          </div>
                          <span className="admin-mobile-row-chevron" aria-hidden="true">
                            <ChevronDown size={16} />
                          </span>
                        </td>
                        <td data-label="Code" style={{ whiteSpace: 'nowrap' }}>
                          <code className="admin-code-chip">{prod.productCode || 'N/A'}</code>
                        </td>
                        <td data-label="Category" style={{ whiteSpace: 'nowrap' }}>
                          <span className="admin-category-badge">{prod.category || 'Women'}</span>
                        </td>
                        <td data-label="Subcategory" style={{ whiteSpace: 'nowrap' }}>
                          <span className="admin-customer-phone">{prod.subcategory || '—'}</span>
                        </td>
                        <td data-label="Price" style={{ whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: '0.45rem' }}>
                            <span className="admin-price-main">BDT {Number(prod.price || 0).toLocaleString()}</span>
                            {prod.originalPrice && prod.originalPrice > prod.price && (
                              <span className="admin-price-strike">BDT {Number(prod.originalPrice).toLocaleString()}</span>
                            )}
                          </div>
                        </td>
                        <td data-label="Stock" style={{ whiteSpace: 'nowrap' }}>
                          <span className={`admin-stock-indicator ${(prod.stockCount || 0) <= 5 ? 'critical' : ''}`}>
                            {prod.stockCount !== undefined ? prod.stockCount : 25} pcs
                          </span>
                        </td>
                        <td data-label="Status" style={{ whiteSpace: 'nowrap' }}>
                          <button
                            className={`admin-stock-toggle-btn ${prod.inStock ? 'in-stock' : 'out-stock'}`}
                            onClick={() => handleToggleStock(prod)}
                            title="Click to toggle stock status"
                          >
                            <span className="toggle-dot" />
                            <span>{prod.inStock ? 'In Stock' : 'Out of Stock'}</span>
                          </button>
                        </td>
                        <td data-label="Badge" style={{ whiteSpace: 'nowrap' }}>
                          {prod.badge ? (
                            <span className="admin-badge-pill">{prod.badge}</span>
                          ) : (
                            <span className="admin-empty-dash">—</span>
                          )}
                        </td>
                        <td data-label="Actions" className="admin-cell-actions" style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div className="admin-table-actions">
                            <button
                              className="admin-icon-btn edit"
                              onClick={() => setEditingProduct(prod)}
                              title="Edit Product"
                            >
                              <Edit2 size={15} />
                            </button>
                            <button
                              className="admin-icon-btn delete"
                              onClick={() => setDeletingProductId(prod._id)}
                              title="Delete Product"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                      );
                    })}

                    {filteredProducts.length === 0 && (
                      <tr className="admin-table-empty-row">
                        <td colSpan="9" style={{ textAlign: 'center', padding: '3rem' }}>
                          <Package size={40} className="admin-empty-icon" />
                          <h4 style={{ marginTop: '0.8rem', color: '#cbd5e1' }}>No Products Found</h4>
                          <p style={{ color: '#94a3b8', fontSize: '0.88rem' }}>
                            Try adjusting your search query or category filter.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ========================================================= */}
          {/* TAB 2.5: TAXONOMY & CATEGORY SUITE                       */}
          {/* ========================================================= */}
          {activeTab === 'categories' && (
            <section className="admin-taxonomy-section">
              <div className="admin-section-header">
                <div>
                  <h2 className="admin-section-title">Category & Subcategory Management</h2>
                  <p className="admin-section-subtitle">
                    Create and manage master boutique categories and subcategories. All updates reflect dynamically on the storefront filter drawer, header menus, and product creation forms.
                  </p>
                </div>

                <div className="admin-header-actions">
                  <button
                    className="admin-btn-secondary"
                    onClick={handleResetCategories}
                    title="Restore factory default collections & subcategories"
                  >
                    <RotateCcw size={15} /> Reset Categories
                  </button>
                  <button
                    className="admin-action-btn gold"
                    onClick={() => setIsAddCategoryModalOpen(true)}
                  >
                    <Plus size={16} /> Add New Category
                  </button>
                </div>
              </div>

              {/* Metrics Overview Banner */}
              <div className="admin-taxonomy-stats-banner">
                <div className="admin-taxonomy-stat-card">
                  <div className="admin-taxonomy-stat-icon">
                    <Layers size={22} />
                  </div>
                  <div className="admin-taxonomy-stat-meta">
                    <span className="admin-taxonomy-stat-value">{categoryTree.length}</span>
                    <span className="admin-taxonomy-stat-label">Main Departments</span>
                  </div>
                </div>

                <div className="admin-taxonomy-stat-card">
                  <div className="admin-taxonomy-stat-icon indigo">
                    <Tag size={22} />
                  </div>
                  <div className="admin-taxonomy-stat-meta">
                    <span className="admin-taxonomy-stat-value">
                      {categoryTree.reduce((acc, c) => acc + (c.subcategories ? c.subcategories.length : 0), 0)}
                    </span>
                    <span className="admin-taxonomy-stat-label">Active Subcategories</span>
                  </div>
                </div>

                <div className="admin-taxonomy-stat-card">
                  <div className="admin-taxonomy-stat-icon emerald">
                    <CheckCircle2 size={22} />
                  </div>
                  <div className="admin-taxonomy-stat-meta">
                    <span className="admin-taxonomy-stat-value">Store Synced</span>
                    <span className="admin-taxonomy-stat-label">Navbar & Filters Live</span>
                  </div>
                </div>
              </div>

              {/* ===================================================== */}
              {/* TABLE 1: MAIN CATEGORIES                              */}
              {/* ===================================================== */}
              <div className="admin-taxonomy-table-block">
                <div className="admin-taxonomy-table-header">
                  <div>
                    <h3 className="admin-panel-title">Main Categories</h3>
                    <p className="admin-panel-subtitle">Master boutique departments synced with storefront navigation</p>
                  </div>
                  <span className="admin-code-chip">{categoryTree.length} Categories</span>
                </div>

                <div className="admin-table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Category Name</th>
                        <th>Short Name</th>
                        <th>Slug / ID</th>
                        <th>Subcategories</th>
                        <th>Catalog Garments</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categoryTree.map((cat) => {
                        const subCount = cat.subcategories ? cat.subcategories.length : 0;
                        const catKey = cat.id || cat._id;
                        const relatedProdCount = products.filter(p => {
                          const pCat = (p.category || '').toLowerCase();
                          const pPar = (p.parentCategory || '').toLowerCase();
                          const cName = (cat.name || '').toLowerCase();
                          const cShort = (cat.shortName || '').toLowerCase();
                          const cId = (cat.id || '').toLowerCase();
                          return pCat === cName || pCat === cShort || pCat === cId || pPar === cName || pPar === cShort || pPar === cId;
                        }).length;

                        const rowKey = `cat-${cat.id || cat._id || cat.name}`;
                        const isExpanded = !!expandedMobileRows[rowKey];

                        return (
                          <tr key={cat.id || cat._id || cat.name} className={isExpanded ? 'mobile-expanded' : ''}>
                            <td
                              data-label="Category Name"
                              className="admin-cell-primary"
                              style={{ whiteSpace: 'nowrap' }}
                              onClick={() => toggleMobileRow(rowKey)}
                            >
                              <span className="admin-customer-name">{cat.name}</span>
                              <span className="admin-mobile-row-chevron" aria-hidden="true">
                                <ChevronDown size={16} />
                              </span>
                            </td>
                            <td data-label="Short Name" style={{ whiteSpace: 'nowrap' }}>
                              <span className="admin-category-badge">{cat.shortName || '—'}</span>
                            </td>
                            <td data-label="Slug / ID" style={{ whiteSpace: 'nowrap' }}>
                              <code className="admin-code-chip">#{cat.id || 'cat'}</code>
                            </td>
                            <td data-label="Subcategories" style={{ whiteSpace: 'nowrap' }}>
                              <span className="admin-customer-phone">{subCount} subcategories</span>
                            </td>
                            <td data-label="Catalog Garments" style={{ whiteSpace: 'nowrap' }}>
                              <span className="admin-stock-indicator">{relatedProdCount} garments</span>
                            </td>
                            <td data-label="Actions" className="admin-cell-actions" style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                              <div className="admin-table-actions">
                                <button
                                  type="button"
                                  className="admin-icon-btn delete"
                                  title={`Delete Category ${cat.name}`}
                                  onClick={() => setDeletingCategoryId(catKey)}
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}

                      {categoryTree.length === 0 && (
                        <tr className="admin-table-empty-row">
                          <td colSpan="6" style={{ textAlign: 'center', padding: '2.5rem' }}>
                            No main categories found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* ===================================================== */}
              {/* TABLE 2: SUBCATEGORIES (SEPARATE TABLE)               */}
              {/* ===================================================== */}
              {(() => {
                const defaultParentKey = selectedSubcatParent || (categoryTree[0] ? (categoryTree[0].id || categoryTree[0]._id) : '');
                const allSubcatRows = categoryTree.flatMap((cat) => {
                  const catKey = cat.id || cat._id;
                  return (cat.subcategories || []).map((sub) => {
                    const subName = typeof sub === 'string' ? sub : sub.name;
                    const subProdCount = products.filter(
                      (p) => (p.subcategory || '').toLowerCase() === (subName || '').toLowerCase()
                    ).length;
                    return {
                      key: `${catKey}-${subName}`,
                      catKey,
                      parentName: cat.name,
                      parentShort: cat.shortName || cat.name,
                      subName,
                      subProdCount
                    };
                  });
                });

                const visibleSubcatRows = subcatTableFilter === 'All'
                  ? allSubcatRows
                  : allSubcatRows.filter((row) => row.catKey === subcatTableFilter);

                return (
                  <div className="admin-taxonomy-table-block">
                    <div className="admin-taxonomy-table-header">
                      <div>
                        <h3 className="admin-panel-title">Subcategories</h3>
                        <p className="admin-panel-subtitle">Manage all nested styles across boutique departments</p>
                      </div>

                      <div className="admin-subcat-table-tools">
                        <select
                          className="admin-form-select admin-subcat-filter-select"
                          value={subcatTableFilter}
                          onChange={(e) => setSubcatTableFilter(e.target.value)}
                          aria-label="Filter subcategories by category"
                        >
                          <option value="All">All Categories ({allSubcatRows.length})</option>
                          {categoryTree.map((cat) => {
                            const k = cat.id || cat._id;
                            return (
                              <option key={k} value={k}>
                                {cat.name}
                              </option>
                            );
                          })}
                        </select>

                        <form
                          className="admin-subcat-inline-add"
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (defaultParentKey) handleQuickAddSubcategory(defaultParentKey);
                          }}
                        >
                          <select
                            className="admin-form-select admin-subcat-parent-select"
                            value={defaultParentKey}
                            onChange={(e) => setSelectedSubcatParent(e.target.value)}
                            aria-label="Parent category"
                          >
                            {categoryTree.map((cat) => {
                              const k = cat.id || cat._id;
                              return (
                                <option key={k} value={k}>
                                  {cat.shortName || cat.name}
                                </option>
                              );
                            })}
                          </select>
                          <input
                            type="text"
                            className="admin-form-input admin-subcat-name-input"
                            placeholder="New subcategory name..."
                            value={newSubcategoryInputs[defaultParentKey] || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setNewSubcategoryInputs((prev) => ({ ...prev, [defaultParentKey]: val }));
                            }}
                          />
                          <button type="submit" className="admin-action-btn gold">
                            <Plus size={15} /> Add
                          </button>
                        </form>
                      </div>
                    </div>

                    <div className="admin-table-container">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Subcategory Name</th>
                            <th>Parent Category</th>
                            <th>Products</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {visibleSubcatRows.map((row) => {
                            const rowKey = `subcat-${row.key}`;
                            const isExpanded = !!expandedMobileRows[rowKey];
                            return (
                            <tr key={row.key} className={isExpanded ? 'mobile-expanded' : ''}>
                              <td
                                data-label="Subcategory Name"
                                className="admin-cell-primary"
                                style={{ whiteSpace: 'nowrap' }}
                                onClick={() => toggleMobileRow(rowKey)}
                              >
                                <span className="admin-customer-name">{row.subName}</span>
                                <span className="admin-mobile-row-chevron" aria-hidden="true">
                                  <ChevronDown size={16} />
                                </span>
                              </td>
                              <td data-label="Parent Category" style={{ whiteSpace: 'nowrap' }}>
                                <span className="admin-category-badge">{row.parentName}</span>
                              </td>
                              <td data-label="Products" style={{ whiteSpace: 'nowrap' }}>
                                <span className="admin-stock-indicator">{row.subProdCount} garments</span>
                              </td>
                              <td data-label="Actions" className="admin-cell-actions" style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                                <div className="admin-table-actions">
                                  <button
                                    type="button"
                                    className="admin-icon-btn delete"
                                    title={`Remove subcategory "${row.subName}"`}
                                    onClick={() => handleDeleteSubcategory(row.catKey, row.subName)}
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                            );
                          })}

                          {visibleSubcatRows.length === 0 && (
                            <tr className="admin-table-empty-row">
                              <td colSpan="4" style={{ textAlign: 'center', padding: '2.5rem' }}>
                                No subcategories found for this filter.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}
            </section>
          )}

          {/* ========================================================= */}
          {/* TAB 3: ORDER FULFILLMENT MANAGEMENT                      */}
          {/* ========================================================= */}
          {activeTab === 'orders' && (
            <section className="admin-orders-section">
              <div className="admin-users-top-bar">
                <div className="admin-users-top-left">
                  <h2 className="admin-section-title">Client Order Management</h2>
                  <p className="admin-section-subtitle">
                    Inspect incoming customer orders, manage fulfillment stages, and verify shipping dispatch.
                  </p>
                </div>

                {/* Centered Search Bar */}
                <div className="admin-users-top-center">
                  <div className="admin-search-wrapper" style={{ width: '100%', maxWidth: '460px' }}>
                    <Search size={16} className="admin-search-icon" />
                    <input
                      type="text"
                      placeholder="Search by order ID (LK-BD-...), customer, phone, address, city..."
                      value={orderSearchQuery}
                      onChange={e => setOrderSearchQuery(e.target.value)}
                      className="admin-search-input"
                    />
                    {orderSearchQuery && (
                      <button type="button" className="admin-clear-search-btn" onClick={() => setOrderSearchQuery('')}>
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Right: Filter Dropdown + Export JSON */}
                <div className="admin-users-top-right">
                  <div className="admin-filter-dropdown-wrap" ref={orderFilterRef}>
                    <button
                      type="button"
                      className={`admin-btn-secondary admin-filter-trigger-btn ${orderStatusFilter !== 'All' ? 'has-filter' : ''}`}
                      onClick={() => setIsOrderFilterOpen((prev) => !prev)}
                    >
                      <Filter size={15} />
                      <span>{orderStatusFilter === 'All' ? 'Filter' : orderStatusFilter}</span>
                      <ChevronDown size={14} className={isOrderFilterOpen ? 'rotate-180' : ''} />
                    </button>

                    {isOrderFilterOpen && (
                      <div className="admin-filter-dropdown-menu" role="menu">
                        {['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(st => (
                          <button
                            key={st}
                            type="button"
                            role="menuitem"
                            className={`admin-filter-dropdown-item ${orderStatusFilter === st ? 'active' : ''}`}
                            onClick={() => {
                              setOrderStatusFilter(st);
                              setIsOrderFilterOpen(false);
                            }}
                          >
                            <span>{st === 'All' ? 'All Orders' : st}</span>
                            {orderStatusFilter === st && <Check size={14} />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    className="admin-btn-secondary"
                    onClick={handleExportOrders}
                    disabled={orders.length === 0}
                  >
                    <Download size={15} /> Export JSON
                  </button>

                  <button
                    type="button"
                    className="admin-action-btn gold"
                    onClick={handleOpenAddOrder}
                  >
                    <Plus size={16} /> Add Order
                  </button>
                </div>
              </div>

              {/* Orders Table (Fits cleanly without horizontal scroll) */}
              <div className="admin-table-container">
                <table className="admin-table admin-orders-table">
                  <thead>
                    <tr>
                      <th>Order Ref</th>
                      <th>Date</th>
                      <th>Customer</th>
                      <th>Phone</th>
                      <th>Address</th>
                      <th>Location</th>
                      <th>Pieces</th>
                      <th>Total</th>
                      <th>Payment</th>
                      <th>Payment No</th>
                      <th>TrxID</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map(order => {
                      const addr = formatCustomerAddress(order.customer);
                      const rowKey = `order-${order.orderId || order._id}`;
                      const isExpanded = !!expandedMobileRows[rowKey];
                      return (
                        <tr key={order.orderId || order._id} className={isExpanded ? 'mobile-expanded' : ''}>
                          <td
                            data-label="Order Ref"
                            className="admin-cell-primary"
                            style={{ whiteSpace: 'nowrap' }}
                            onClick={() => toggleMobileRow(rowKey)}
                          >
                            <code className="admin-order-code">{order.orderId}</code>
                            <span className="admin-mobile-row-chevron" aria-hidden="true">
                              <ChevronDown size={16} />
                            </span>
                          </td>
                          <td data-label="Date" style={{ whiteSpace: 'nowrap' }}>
                            <span className="admin-order-date">
                              {order.date || (order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Recent')}
                            </span>
                          </td>
                          <td data-label="Customer" style={{ whiteSpace: 'nowrap' }}>
                            <strong className="admin-customer-name">{order.customer?.fullName || 'Client'}</strong>
                          </td>
                          <td data-label="Phone" style={{ whiteSpace: 'nowrap' }}>
                            <span className="admin-customer-phone">{order.customer?.phone || '—'}</span>
                          </td>
                          <td data-label="Address" className="admin-order-address-col" title={addr.full}>
                            <span className="admin-address-text">{addr.street || '—'}</span>
                          </td>
                          <td data-label="Location" className="admin-order-location-col">
                            <span className="admin-city-text admin-location-wrap">
                              <MapPin size={13} style={{ flexShrink: 0, marginTop: '2px' }} />
                              <span>{addr.location || '—'}</span>
                            </span>
                          </td>
                          <td data-label="Pieces" style={{ whiteSpace: 'nowrap' }}>
                            <span className="admin-items-count-badge">
                              {order.items?.length || 1} {order.items?.length === 1 ? 'item' : 'items'}
                            </span>
                          </td>
                          <td data-label="Total" style={{ whiteSpace: 'nowrap' }}>
                            <strong className="admin-order-total-text">
                              BDT {Number(order.total || 0).toLocaleString()}
                            </strong>
                          </td>
                          <td data-label="Payment" style={{ whiteSpace: 'nowrap' }}>
                            <span className="admin-pay-badge">
                              {order.customer?.paymentMethod?.toUpperCase() || 'COD'}
                            </span>
                          </td>
                          <td data-label="Payment No" style={{ whiteSpace: 'nowrap' }}>
                            <span className="admin-customer-phone">
                              {order.customer?.paymentSenderNumber || '—'}
                            </span>
                          </td>
                          <td data-label="TrxID" style={{ whiteSpace: 'nowrap' }}>
                            {order.customer?.paymentTransactionId ? (
                              <code className="admin-code-chip">{order.customer.paymentTransactionId}</code>
                            ) : (
                              <span className="admin-customer-phone">—</span>
                            )}
                          </td>
                          <td data-label="Status" style={{ whiteSpace: 'nowrap' }}>
                            <select
                              className={`admin-status-select ${order.status?.toLowerCase()}`}
                              value={order.status || 'Pending'}
                              onChange={e => handleUpdateOrderStatus(order.orderId || order._id, e.target.value)}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Processing">Processing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td data-label="Actions" className="admin-cell-actions" style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <div className="admin-table-actions">
                              <button
                                className="admin-icon-btn view"
                                onClick={() => setSelectedOrderDetails(order)}
                                title="View Full Order Invoice"
                              >
                                <Eye size={15} />
                              </button>
                              <button
                                type="button"
                                className="admin-icon-btn edit"
                                onClick={() => handleOpenEditOrder(order)}
                                title="Edit Order"
                              >
                                <Edit2 size={15} />
                              </button>
                              <button
                                className="admin-icon-btn delete"
                                onClick={() => handleDeleteOrder(order.orderId || order._id)}
                                title="Delete Order"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                    {filteredOrders.length === 0 && (
                      <tr className="admin-table-empty-row">
                        <td colSpan="13" style={{ textAlign: 'center', padding: '3rem' }}>
                          <ShoppingBag size={40} className="admin-empty-icon" />
                          <h4 style={{ marginTop: '0.8rem', color: '#cbd5e1' }}>No Orders Matched</h4>
                          <p style={{ color: '#94a3b8', fontSize: '0.88rem' }}>
                            Try adjusting search keywords or selecting 'All' status.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ========================================================= */}
          {/* TAB 3.5: PAYMENT COLLECTION                               */}
          {/* ========================================================= */}
          {activeTab === 'payments' && (
            <section className="admin-payments-section">
              <div className="admin-users-top-bar">
                <div className="admin-users-top-left">
                  <h2 className="admin-section-title">Payment Collection</h2>
                  <p className="admin-section-subtitle">
                    Track order payments, COD collections, and settlement balances.
                  </p>
                </div>

                {/* Centered Search Bar */}
                <div className="admin-users-top-center">
                  <div className="admin-search-wrapper" style={{ width: '100%', maxWidth: '460px' }}>
                    <Search size={16} className="admin-search-icon" />
                    <input
                      type="text"
                      placeholder="Search by order ref, customer, phone, method..."
                      value={paymentSearchQuery}
                      onChange={(e) => setPaymentSearchQuery(e.target.value)}
                      className="admin-search-input"
                    />
                    {paymentSearchQuery && (
                      <button
                        type="button"
                        className="admin-clear-search-btn"
                        onClick={() => setPaymentSearchQuery('')}
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Right: Filter Dropdown + Export JSON */}
                <div className="admin-users-top-right">
                  <div className="admin-filter-dropdown-wrap" ref={paymentFilterRef}>
                    <button
                      type="button"
                      className={`admin-btn-secondary admin-filter-trigger-btn ${paymentStatusFilter !== 'All' ? 'has-filter' : ''}`}
                      onClick={() => setIsPaymentFilterOpen((prev) => !prev)}
                    >
                      <Filter size={15} />
                      <span>{paymentStatusFilter === 'All' ? 'Filter' : paymentStatusFilter}</span>
                      <ChevronDown size={14} className={isPaymentFilterOpen ? 'rotate-180' : ''} />
                    </button>

                    {isPaymentFilterOpen && (
                      <div className="admin-filter-dropdown-menu" role="menu">
                        {['All', 'Paid', 'Unpaid', 'Partial', 'Refunded'].map((st) => (
                          <button
                            key={st}
                            type="button"
                            role="menuitem"
                            className={`admin-filter-dropdown-item ${paymentStatusFilter === st ? 'active' : ''}`}
                            onClick={() => {
                              setPaymentStatusFilter(st);
                              setIsPaymentFilterOpen(false);
                            }}
                          >
                            <span>{st === 'All' ? 'All Payments' : st}</span>
                            {paymentStatusFilter === st && <Check size={14} />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    className="admin-btn-secondary"
                    onClick={handleExportPayments}
                    disabled={paymentRows.length === 0}
                  >
                    <Download size={15} /> Export JSON
                  </button>

                  <button
                    type="button"
                    className="admin-action-btn gold"
                    onClick={handleOpenAddPayment}
                  >
                    <Plus size={16} /> Add Payment
                  </button>
                </div>
              </div>

              {/* Payment Collection Summary Cards */}
              <div className="admin-taxonomy-stats-banner" style={{ marginBottom: '1.5rem' }}>
                <div className="admin-taxonomy-stat-card">
                  <div className="admin-taxonomy-stat-icon emerald">
                    <DollarSign size={20} />
                  </div>
                  <div className="admin-taxonomy-stat-meta">
                    <span className="admin-taxonomy-stat-value">
                      BDT {paymentStats.totalCollected.toLocaleString()}
                    </span>
                    <span className="admin-taxonomy-stat-label">Total Collected</span>
                  </div>
                </div>

                <div className="admin-taxonomy-stat-card">
                  <div className="admin-taxonomy-stat-icon">
                    <Clock size={20} />
                  </div>
                  <div className="admin-taxonomy-stat-meta">
                    <span className="admin-taxonomy-stat-value">
                      BDT {paymentStats.totalDue.toLocaleString()}
                    </span>
                    <span className="admin-taxonomy-stat-label">Pending Due</span>
                  </div>
                </div>

                <div className="admin-taxonomy-stat-card">
                  <div className="admin-taxonomy-stat-icon indigo">
                    <CheckCircle2 size={20} />
                  </div>
                  <div className="admin-taxonomy-stat-meta">
                    <span className="admin-taxonomy-stat-value">
                      {paymentStats.paidCount} / {paymentRows.length}
                    </span>
                    <span className="admin-taxonomy-stat-label">Orders Settled</span>
                  </div>
                </div>
              </div>

              {/* Payment Collection Table (Single-line per cell) */}
              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order Ref</th>
                      <th>Date</th>
                      <th>Customer</th>
                      <th>Phone</th>
                      <th>Method</th>
                      <th>Payment No</th>
                      <th>TrxID</th>
                      <th>Total</th>
                      <th>Collected</th>
                      <th>Due</th>
                      <th>Payment Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPaymentRows.map((row) => {
                      const rowKey = `pay-${row.id}`;
                      const isExpanded = !!expandedMobileRows[rowKey];
                      return (
                      <tr key={row.id} className={isExpanded ? 'mobile-expanded' : ''}>
                        <td
                          data-label="Order Ref"
                          className="admin-cell-primary"
                          style={{ whiteSpace: 'nowrap' }}
                          onClick={() => toggleMobileRow(rowKey)}
                        >
                          <code className="admin-order-code">{row.id}</code>
                          <span className="admin-mobile-row-chevron" aria-hidden="true">
                            <ChevronDown size={16} />
                          </span>
                        </td>
                        <td data-label="Date" style={{ whiteSpace: 'nowrap' }}>
                          <span className="admin-order-date">{row.date}</span>
                        </td>
                        <td data-label="Customer" style={{ whiteSpace: 'nowrap' }}>
                          <strong className="admin-customer-name">{row.customerName}</strong>
                        </td>
                        <td data-label="Phone" style={{ whiteSpace: 'nowrap' }}>
                          <span className="admin-customer-phone">{row.phone}</span>
                        </td>
                        <td data-label="Method" style={{ whiteSpace: 'nowrap' }}>
                          <span className="admin-pay-badge">{row.method}</span>
                        </td>
                        <td data-label="Payment No" style={{ whiteSpace: 'nowrap' }}>
                          <span className="admin-customer-phone">{row.paymentNumber || '—'}</span>
                        </td>
                        <td data-label="TrxID" style={{ whiteSpace: 'nowrap' }}>
                          {row.transactionId && row.transactionId !== '—' ? (
                            <code className="admin-code-chip">{row.transactionId}</code>
                          ) : (
                            <span className="admin-customer-phone">—</span>
                          )}
                        </td>
                        <td data-label="Total" style={{ whiteSpace: 'nowrap' }}>
                          <strong className="admin-order-total-text">
                            BDT {row.total.toLocaleString()}
                          </strong>
                        </td>
                        <td data-label="Collected" style={{ whiteSpace: 'nowrap' }}>
                          <span className="admin-stock-indicator">
                            BDT {row.collected.toLocaleString()}
                          </span>
                        </td>
                        <td data-label="Due" style={{ whiteSpace: 'nowrap' }}>
                          <span className={`admin-stock-indicator ${row.due > 0 ? 'critical' : ''}`}>
                            BDT {row.due.toLocaleString()}
                          </span>
                        </td>
                        <td data-label="Payment Status" style={{ whiteSpace: 'nowrap' }}>
                          <select
                            className={`admin-status-select ${
                              row.paymentStatus === 'Paid'
                                ? 'delivered'
                                : row.paymentStatus === 'Unpaid'
                                  ? 'pending'
                                  : row.paymentStatus === 'Partial'
                                    ? 'processing'
                                    : 'cancelled'
                            }`}
                            value={row.paymentStatus}
                            onChange={(e) => handleUpdatePaymentStatus(row, e.target.value)}
                          >
                            <option value="Unpaid">Unpaid</option>
                            <option value="Partial">Partial</option>
                            <option value="Paid">Paid</option>
                            <option value="Refunded">Refunded</option>
                          </select>
                        </td>
                        <td data-label="Actions" className="admin-cell-actions" style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div className="admin-table-actions">
                            {row.order && (
                              <button
                                type="button"
                                className="admin-icon-btn view"
                                onClick={() => setSelectedOrderDetails(row.order)}
                                title="View Order Invoice"
                              >
                                <Eye size={15} />
                              </button>
                            )}
                            <button
                              type="button"
                              className="admin-icon-btn edit"
                              onClick={() => handleOpenEditPayment(row)}
                              title="Edit Payment"
                            >
                              <Edit2 size={15} />
                            </button>
                            <button
                              type="button"
                              className="admin-icon-btn delete"
                              onClick={() => handleDeletePaymentRow(row)}
                              title="Delete Payment Record"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                      );
                    })}

                    {filteredPaymentRows.length === 0 && (
                      <tr className="admin-table-empty-row">
                        <td colSpan="12" style={{ textAlign: 'center', padding: '3rem' }}>
                          <CreditCard size={40} className="admin-empty-icon" />
                          <h4 style={{ marginTop: '0.8rem' }}>No Payment Records Found</h4>
                          <p style={{ fontSize: '0.88rem', opacity: 0.75 }}>
                            Orders placed on the storefront will automatically appear here for payment tracking.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ========================================================= */}
          {/* TAB: USER'S DIRECTORY & MANAGEMENT                        */}
          {/* ========================================================= */}
          {activeTab === 'users' && (
            <section className="admin-users-section">
              {/* Top Header Row: Title (Left) + Search Bar (Center) + Filter Dropdown & Add User (Right) */}
              <div className="admin-users-top-bar">
                <div className="admin-users-top-left">
                  <h2 className="admin-section-title">User's Management</h2>
                  <p className="admin-section-subtitle">
                    Manage admin panel accounts, team roles, and access status.
                  </p>
                </div>

                {/* Centered Search Bar */}
                <div className="admin-users-top-center">
                  <div className="admin-search-wrapper" style={{ width: '100%', maxWidth: '460px' }}>
                    <Search size={16} className="admin-search-icon" />
                    <input
                      type="text"
                      placeholder="Search by name, username, email, or role..."
                      value={userSearchQuery}
                      onChange={(e) => setUserSearchQuery(e.target.value)}
                      className="admin-search-input"
                    />
                    {userSearchQuery && (
                      <button
                        type="button"
                        className="admin-clear-search-btn"
                        onClick={() => setUserSearchQuery('')}
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Right: Filter Dropdown Button + Add User */}
                <div className="admin-users-top-right">
                  <div className="admin-filter-dropdown-wrap" ref={userFilterRef}>
                    <button
                      type="button"
                      className={`admin-btn-secondary admin-filter-trigger-btn ${userRoleFilter !== 'All' ? 'has-filter' : ''}`}
                      onClick={() => setIsUserFilterOpen((prev) => !prev)}
                    >
                      <Filter size={15} />
                      <span>{userRoleFilter === 'All' ? 'Filter' : userRoleFilter}</span>
                      <ChevronDown size={14} className={isUserFilterOpen ? 'rotate-180' : ''} />
                    </button>

                    {isUserFilterOpen && (
                      <div className="admin-filter-dropdown-menu" role="menu">
                        {['All', 'Super Admin', 'Admin', 'Manager', 'Staff'].map((role) => (
                          <button
                            key={role}
                            type="button"
                            role="menuitem"
                            className={`admin-filter-dropdown-item ${userRoleFilter === role ? 'active' : ''}`}
                            onClick={() => {
                              setUserRoleFilter(role);
                              setIsUserFilterOpen(false);
                            }}
                          >
                            <span>{role === 'All' ? 'All Roles' : role}</span>
                            {userRoleFilter === role && <Check size={14} />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    className="admin-action-btn gold"
                    onClick={handleOpenAddUser}
                  >
                    <Plus size={16} /> Add User
                  </button>
                </div>
              </div>

              {/* Summary KPI Cards */}
              <div className="admin-taxonomy-stats-banner" style={{ marginBottom: '1.5rem' }}>
                <div className="admin-taxonomy-stat-card">
                  <div className="admin-taxonomy-stat-icon">
                    <Users size={20} />
                  </div>
                  <div className="admin-taxonomy-stat-meta">
                    <span className="admin-taxonomy-stat-value">{allUsers.length}</span>
                    <span className="admin-taxonomy-stat-label">Total Panel Users</span>
                  </div>
                </div>

                <div className="admin-taxonomy-stat-card">
                  <div className="admin-taxonomy-stat-icon indigo">
                    <ShieldCheck size={20} />
                  </div>
                  <div className="admin-taxonomy-stat-meta">
                    <span className="admin-taxonomy-stat-value">
                      {allUsers.filter((u) => u.role === 'Super Admin' || u.role === 'Admin').length}
                    </span>
                    <span className="admin-taxonomy-stat-label">Admins</span>
                  </div>
                </div>

                <div className="admin-taxonomy-stat-card">
                  <div className="admin-taxonomy-stat-icon emerald">
                    <CheckCircle2 size={20} />
                  </div>
                  <div className="admin-taxonomy-stat-meta">
                    <span className="admin-taxonomy-stat-value">
                      {allUsers.filter((u) => u.status === 'Active').length}
                    </span>
                    <span className="admin-taxonomy-stat-label">Active Accounts</span>
                  </div>
                </div>
              </div>

              {/* Users Table (Single-line per cell) */}
              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Username</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => {
                      const rowKey = `user-${user.id}`;
                      const isExpanded = !!expandedMobileRows[rowKey];
                      return (
                      <tr key={user.id} className={isExpanded ? 'mobile-expanded' : ''}>
                        <td
                          data-label="Name"
                          className="admin-cell-primary"
                          style={{ whiteSpace: 'nowrap' }}
                          onClick={() => toggleMobileRow(rowKey)}
                        >
                          <div className="admin-user-name-cell">
                            {user.avatar ? (
                              <img src={user.avatar} alt={user.name} className="admin-user-avatar-sm" />
                            ) : (
                              <span className="admin-user-avatar-fallback-sm">
                                {getUserInitials(user.name)}
                              </span>
                            )}
                            <span className="admin-customer-name">{user.name}</span>
                          </div>
                          <span className="admin-mobile-row-chevron" aria-hidden="true">
                            <ChevronDown size={16} />
                          </span>
                        </td>
                        <td data-label="Username" style={{ whiteSpace: 'nowrap' }}>
                          <span className="admin-code-chip">@{user.username || 'admin'}</span>
                        </td>
                        <td data-label="Email" style={{ whiteSpace: 'nowrap' }}>
                          <span className="admin-customer-phone">{user.email}</span>
                        </td>
                        <td data-label="Phone" style={{ whiteSpace: 'nowrap' }}>
                          <span className="admin-customer-phone">{user.phone}</span>
                        </td>
                        <td data-label="Role" style={{ whiteSpace: 'nowrap' }}>
                          <span className="admin-category-badge">{user.role}</span>
                        </td>
                        <td data-label="Status" style={{ whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            className={`admin-stock-toggle-btn ${user.status === 'Active' ? 'in-stock' : 'out-stock'}`}
                            onClick={() => handleToggleUserStatus(user.id)}
                            disabled={user.isSystem}
                            title={user.isSystem ? 'Primary Super Admin is always active' : 'Toggle account status'}
                          >
                            <span className="toggle-dot" />
                            <span>{user.status || 'Active'}</span>
                          </button>
                        </td>
                        <td data-label="Actions" className="admin-cell-actions" style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div className="admin-table-actions">
                            <button
                              type="button"
                              className="admin-icon-btn edit"
                              onClick={() => handleOpenEditUser(user)}
                              title="Edit User"
                            >
                              <Edit2 size={15} />
                            </button>
                            <button
                              type="button"
                              className="admin-icon-btn delete"
                              onClick={() => {
                                if (user.isSystem) {
                                  if (showToast) showToast('Primary Super Admin cannot be removed', true);
                                  return;
                                }
                                handleDeleteUser(user.id);
                              }}
                              title={user.isSystem ? 'Primary Super Admin cannot be removed' : 'Remove User'}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                      );
                    })}

                    {filteredUsers.length === 0 && (
                      <tr className="admin-table-empty-row">
                        <td colSpan="7" style={{ textAlign: 'center', padding: '3rem' }}>
                          <Users size={40} className="admin-empty-icon" />
                          <h4 style={{ marginTop: '0.8rem' }}>No Users Found</h4>
                          <p style={{ fontSize: '0.88rem', opacity: 0.75 }}>
                            Try adjusting your search or add a new admin/staff user.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ========================================================= */}
          {/* TAB 4: SYSTEM HEALTH & SEED TOOLS                        */}
          {/* ========================================================= */}
          {activeTab === 'system' && (
            <section className="admin-system-section">
              <div className="admin-section-header">
                <div>
                  <h2 className="admin-section-title">System Infrastructure & Diagnostics</h2>
                  <p className="admin-section-subtitle">
                    Check live database connectivity, reset factory catalogs, and test API health.
                  </p>
                </div>

                <button
                  className="admin-btn-secondary"
                  onClick={checkHealth}
                >
                  <RefreshCw size={15} /> Ping Health
                </button>
              </div>

              <div className="admin-system-cards-grid">
                {/* Database Status Card */}
                <div className="admin-panel-card">
                  <div className="admin-panel-header">
                    <div className="admin-infra-icon-wrap">
                      <Database size={24} color="#facc15" />
                    </div>
                    <div>
                      <h3 className="admin-panel-title">MongoDB Connection</h3>
                      <p className="admin-panel-subtitle">Backend database cluster status</p>
                    </div>
                  </div>

                  <div className="admin-health-metrics">
                    <div className="admin-health-row">
                      <span>Database Status</span>
                      <span className={`admin-status-badge ${dbHealth?.database?.connected ? 'delivered' : 'pending'}`}>
                        {dbHealth?.database?.connected ? 'Connected (Atlas)' : 'In-Memory Fallback'}
                      </span>
                    </div>

                    <div className="admin-health-row">
                      <span>API Server Port</span>
                      <code>5000</code>
                    </div>

                    <div className="admin-health-row">
                      <span>Active Products in Memory/DB</span>
                      <strong>{products.length}</strong>
                    </div>

                    <div className="admin-health-row">
                      <span>Orders In Session</span>
                      <strong>{orders.length}</strong>
                    </div>
                  </div>

                  <p className="admin-db-tip">
                    {dbHealth?.database?.connected ? (
                      '✅ MongoDB Atlas is connected. All new pieces and order updates are persisted permanently in the cloud database.'
                    ) : (
                      'ℹ️ MongoDB is currently running in local in-memory fallback mode. Catalog changes and orders work smoothly and instantly for testing in this session.'
                    )}
                  </p>
                </div>

                {/* Seed & Catalog Reset Card */}
                <div className="admin-panel-card">
                  <div className="admin-panel-header">
                    <div className="admin-infra-icon-wrap">
                      <Sparkles size={24} color="#38bdf8" />
                    </div>
                    <div>
                      <h3 className="admin-panel-title">Haute Couture Catalog Seed</h3>
                      <p className="admin-panel-subtitle">Factory restore master collection</p>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: 1.6 }}>
                    Restores the full master catalog of 20+ curated sample dresses, royal kaftans, abayas, kurtas, and pashmina shawls with high-resolution imagery and specs.
                  </p>

                  <div className="admin-seed-actions">
                    <button
                      className="admin-btn-primary"
                      onClick={handleSeedCatalog}
                      disabled={isSeeding}
                    >
                      <RefreshCw size={16} className={isSeeding ? 'animate-spin' : ''} />
                      {isSeeding ? 'Restoring Catalog...' : 'Seed / Reset Master Catalog'}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ========================================================= */}
          {/* TAB 5: WEBSITE MEDIA & BANNERS MANAGEMENT                */}
          {/* ========================================================= */}
          {activeTab === 'media' && (
            <section className="admin-media-section">
              <div className="admin-section-header">
                <div>
                  <h2 className="admin-section-title">Visual Media & Experience Suite</h2>
                  <p className="admin-section-subtitle">
                    Directly customize homepage hero carousel slides, featured categories, newsletter banner, and announcement texts.
                  </p>
                </div>

                <div className="admin-header-actions">
                  <button
                    className="admin-btn-secondary"
                    onClick={handleResetMedia}
                    disabled={isResettingMedia}
                    title="Restore factory default boutique imagery"
                  >
                    <RotateCcw size={15} className={isResettingMedia ? 'animate-spin' : ''} />
                    <span>Reset Defaults</span>
                  </button>
                  <button
                    className="admin-btn-primary"
                    onClick={handleSaveMedia}
                    disabled={isSavingMedia}
                  >
                    <Check size={16} />
                    <span>{isSavingMedia ? 'Saving Media...' : 'Save Media Changes'}</span>
                  </button>
                </div>
              </div>

              {/* Sub-Navigation Bar */}
              <div className="admin-media-subnav">
                <button
                  className={`admin-media-subbtn ${activeMediaSubSection === 'hero' ? 'active' : ''}`}
                  onClick={() => setActiveMediaSubSection('hero')}
                >
                  <Sliders size={16} />
                  <span>Hero Slides ({mediaData.heroSlides?.length || 0})</span>
                </button>

                <button
                  className={`admin-media-subbtn ${activeMediaSubSection === 'categories' ? 'active' : ''}`}
                  onClick={() => setActiveMediaSubSection('categories')}
                >
                  <Package size={16} />
                  <span>Category Showpieces</span>
                </button>

                <button
                  className={`admin-media-subbtn ${activeMediaSubSection === 'banners' ? 'active' : ''}`}
                  onClick={() => setActiveMediaSubSection('banners')}
                >
                  <ImageIcon size={16} />
                  <span>Newsletter & Announcement</span>
                </button>

                <button
                  className={`admin-media-subbtn ${activeMediaSubSection === 'presets' ? 'active' : ''}`}
                  onClick={() => setActiveMediaSubSection('presets')}
                >
                  <Sparkles size={16} color="#facc15" />
                  <span>Curated Luxury Presets</span>
                </button>
              </div>

              {/* ------------------------------------------------------- */}
              {/* SUB-TAB 1: HERO CAROUSEL SLIDES                         */}
              {/* ------------------------------------------------------- */}
              {activeMediaSubSection === 'hero' && (
                <div className="admin-hero-editor-container">
                  <div className="admin-editor-meta-bar">
                    <div>
                      <h3 className="admin-editor-title">Homepage Hero Slides</h3>
                      <p className="admin-editor-desc">
                        Configure high-resolution background imagery, headlines, discounts, and floating thumbnails.
                      </p>
                    </div>
                    <button
                      className="admin-btn-secondary"
                      onClick={handleAddHeroSlide}
                    >
                      <Plus size={15} /> Add Another Slide
                    </button>
                  </div>

                  <div className="admin-hero-slides-grid">
                    {mediaData.heroSlides.map((slide, index) => (
                      <div key={slide.id || index} className="admin-slide-card">
                        <div className="admin-slide-card-header">
                          <div className="admin-slide-header-left">
                            <span className="admin-slide-number">Slide #{index + 1}</span>
                            <span className="admin-slide-cat-badge">{slide.category}</span>
                          </div>
                          <button
                            className="admin-icon-btn delete"
                            onClick={() => handleDeleteHeroSlide(index)}
                            title="Delete Slide"
                            disabled={mediaData.heroSlides.length <= 1}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <div className="admin-slide-body-grid">
                          {/* Left: Inputs */}
                          <div className="admin-slide-inputs-col">
                            <div className="admin-form-group">
                              <label className="admin-form-label">Eyebrow Tag</label>
                              <input
                                type="text"
                                className="admin-form-input"
                                value={slide.tag}
                                onChange={e => handleUpdateSlideField(index, 'tag', e.target.value)}
                                placeholder="e.g. 45% off - sale is live"
                              />
                            </div>

                            <div className="admin-form-group">
                              <label className="admin-form-label">Headline Title</label>
                              <input
                                type="text"
                                className="admin-form-input"
                                value={slide.title}
                                onChange={e => handleUpdateSlideField(index, 'title', e.target.value)}
                                placeholder="Hero Headline"
                              />
                            </div>

                            <div className="admin-form-group">
                              <label className="admin-form-label">Category Target</label>
                              <select
                                className="admin-form-select"
                                value={slide.category}
                                onChange={e => handleUpdateSlideField(index, 'category', e.target.value)}
                              >
                                <option value="Modest Dresses">Modest Dresses</option>
                                <option value="Abayas">Abayas</option>
                                <option value="Occasion Wear">Occasion Wear</option>
                                <option value="Scarves & Hijabs">Scarves & Hijabs</option>
                                <option value="Women">Women</option>
                                <option value="Men">Men</option>
                                <option value="Kids">Kids</option>
                                <option value="Accessories">Accessories</option>
                              </select>
                            </div>

                            <div className="admin-form-group">
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                                <label className="admin-form-label" style={{ margin: 0 }}>Background Image (1600x900)</label>
                                <label className="admin-file-upload-badge" title="Upload local image file">
                                  <UploadCloud size={13} />
                                  <span>Upload File</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    style={{ display: 'none' }}
                                    onChange={e => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onload = ev => {
                                          if (typeof ev.target.result === 'string') {
                                            handleUpdateSlideField(index, 'bgImage', ev.target.result);
                                          }
                                        };
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                  />
                                </label>
                              </div>
                              <input
                                type="text"
                                className="admin-form-input"
                                value={slide.bgImage?.startsWith('data:image') ? '[Uploaded Local File]' : slide.bgImage}
                                onChange={e => handleUpdateSlideField(index, 'bgImage', e.target.value)}
                                placeholder="https://... or upload file"
                              />
                            </div>

                            <div className="admin-form-group">
                              <label className="admin-form-label">Thumbnail Image URL (Optional)</label>
                              <input
                                type="url"
                                className="admin-form-input"
                                value={slide.thumbImage || ''}
                                onChange={e => handleUpdateSlideField(index, 'thumbImage', e.target.value)}
                                placeholder="Leave empty to use main image"
                              />
                            </div>

                            <div className="admin-form-group">
                              <label className="admin-form-label">Subtitle Description</label>
                              <textarea
                                rows="2"
                                className="admin-form-textarea"
                                value={slide.description}
                                onChange={e => handleUpdateSlideField(index, 'description', e.target.value)}
                              />
                            </div>
                          </div>

                          {/* Right: Live Preview */}
                          <div className="admin-slide-preview-col">
                            <label className="admin-form-label">Live Slide Preview</label>
                            <div className="admin-hero-preview-frame">
                              <img
                                src={slide.bgImage}
                                alt={slide.title}
                                className="admin-hero-preview-img"
                                onError={(e) => {
                                  e.target.src = 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=75';
                                }}
                              />
                              <div className="admin-hero-preview-overlay" />
                              <div className="admin-hero-preview-content">
                                <span className="admin-preview-tag">{slide.tag || 'Boutique Exclusive'}</span>
                                <h4 className="admin-preview-h4">{slide.title || 'Slide Headline'}</h4>
                                <p className="admin-preview-p">{slide.description}</p>
                              </div>
                            </div>

                            <div className="admin-preset-quick-picker">
                              <label className="admin-form-label">Quick Apply Preset:</label>
                              <div className="admin-preset-mini-chips">
                                {CURATED_PRESETS.slice(0, 3).map(preset => (
                                  <button
                                    key={preset.id}
                                    type="button"
                                    className="admin-preset-chip"
                                    onClick={() => handleApplyPresetToSlide(index, preset)}
                                  >
                                    {preset.name}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ------------------------------------------------------- */}
              {/* SUB-TAB 2: FEATURED CATEGORIES SHOWPIECES               */}
              {/* ------------------------------------------------------- */}
              {activeMediaSubSection === 'categories' && (
                <div className="admin-categories-editor-container">
                  <div className="admin-editor-meta-bar">
                    <div>
                      <h3 className="admin-editor-title">Category Showpiece Showcase</h3>
                      <p className="admin-editor-desc">
                        Customize the 1 - 2 - 1 grid cards displayed on the homepage (Women's tall card, Men's, Kids, Accessories).
                      </p>
                    </div>
                  </div>

                  <div className="admin-cat-cards-editor-grid">
                    {/* Women's Tall Card */}
                    <div className="admin-cat-card-editor">
                      <div className="admin-cat-card-header">
                        <span className="cat-card-badge">TALL SHOWPIECE</span>
                        <h4>For Women's Banner</h4>
                      </div>

                      <div className="admin-cat-preview-frame tall">
                        <img
                          src={mediaData.categoryImages?.women}
                          alt="Women"
                          className="admin-cat-preview-img"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=700&q=75';
                          }}
                        />
                        <div className="admin-cat-preview-overlay">
                          <span className="cat-overlay-title">For Women's</span>
                          <span className="cat-overlay-items">2500+ Items</span>
                        </div>
                      </div>

                      <div className="admin-form-group" style={{ marginTop: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                          <label className="admin-form-label" style={{ margin: 0 }}>Image URL (Portrait 700x1000)</label>
                          <label className="admin-file-upload-badge" title="Upload image file">
                            <UploadCloud size={13} />
                            <span>Upload File</span>
                            <input
                              type="file"
                              accept="image/*"
                              style={{ display: 'none' }}
                              onChange={e => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onload = ev => {
                                    if (typeof ev.target.result === 'string') {
                                      handleUpdateCategoryImage('women', ev.target.result);
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                          </label>
                        </div>
                        <input
                          type="text"
                          className="admin-form-input"
                          value={mediaData.categoryImages?.women?.startsWith('data:image') ? '[Uploaded Local File]' : (mediaData.categoryImages?.women || '')}
                          onChange={e => handleUpdateCategoryImage('women', e.target.value)}
                          placeholder="https://... or upload file"
                        />
                      </div>
                    </div>

                    {/* Men's Card */}
                    <div className="admin-cat-card-editor">
                      <div className="admin-cat-card-header">
                        <span className="cat-card-badge">HALF CARD</span>
                        <h4>For Men's Banner</h4>
                      </div>

                      <div className="admin-cat-preview-frame">
                        <img
                          src={mediaData.categoryImages?.men}
                          alt="Men"
                          className="admin-cat-preview-img"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=650&q=75';
                          }}
                        />
                        <div className="admin-cat-preview-overlay">
                          <span className="cat-overlay-title">For Men's</span>
                          <span className="cat-overlay-items">1500+ Items</span>
                        </div>
                      </div>

                      <div className="admin-form-group" style={{ marginTop: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                          <label className="admin-form-label" style={{ margin: 0 }}>Image URL (650x450)</label>
                          <label className="admin-file-upload-badge" title="Upload image file">
                            <UploadCloud size={13} />
                            <span>Upload File</span>
                            <input
                              type="file"
                              accept="image/*"
                              style={{ display: 'none' }}
                              onChange={e => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onload = ev => {
                                    if (typeof ev.target.result === 'string') {
                                      handleUpdateCategoryImage('men', ev.target.result);
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                          </label>
                        </div>
                        <input
                          type="text"
                          className="admin-form-input"
                          value={mediaData.categoryImages?.men?.startsWith('data:image') ? '[Uploaded Local File]' : (mediaData.categoryImages?.men || '')}
                          onChange={e => handleUpdateCategoryImage('men', e.target.value)}
                          placeholder="https://... or upload file"
                        />
                      </div>
                    </div>

                    {/* Kids Card */}
                    <div className="admin-cat-card-editor">
                      <div className="admin-cat-card-header">
                        <span className="cat-card-badge">HALF CARD</span>
                        <h4>For Kids Banner</h4>
                      </div>

                      <div className="admin-cat-preview-frame">
                        <img
                          src={mediaData.categoryImages?.kids}
                          alt="Kids"
                          className="admin-cat-preview-img"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=650&q=75';
                          }}
                        />
                        <div className="admin-cat-preview-overlay">
                          <span className="cat-overlay-title">For Kids</span>
                          <span className="cat-overlay-items">1200+ Items</span>
                        </div>
                      </div>

                      <div className="admin-form-group" style={{ marginTop: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                          <label className="admin-form-label" style={{ margin: 0 }}>Image URL (650x450)</label>
                          <label className="admin-file-upload-badge" title="Upload image file">
                            <UploadCloud size={13} />
                            <span>Upload File</span>
                            <input
                              type="file"
                              accept="image/*"
                              style={{ display: 'none' }}
                              onChange={e => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onload = ev => {
                                    if (typeof ev.target.result === 'string') {
                                      handleUpdateCategoryImage('kids', ev.target.result);
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                          </label>
                        </div>
                        <input
                          type="text"
                          className="admin-form-input"
                          value={mediaData.categoryImages?.kids?.startsWith('data:image') ? '[Uploaded Local File]' : (mediaData.categoryImages?.kids || '')}
                          onChange={e => handleUpdateCategoryImage('kids', e.target.value)}
                          placeholder="https://... or upload file"
                        />
                      </div>
                    </div>

                    {/* Accessories Card */}
                    <div className="admin-cat-card-editor">
                      <div className="admin-cat-card-header">
                        <span className="cat-card-badge">HALF CARD</span>
                        <h4>Accessories Banner</h4>
                      </div>

                      <div className="admin-cat-preview-frame">
                        <img
                          src={mediaData.categoryImages?.accessories}
                          alt="Accessories"
                          className="admin-cat-preview-img"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=650&q=75';
                          }}
                        />
                        <div className="admin-cat-preview-overlay">
                          <span className="cat-overlay-title">Accessories</span>
                          <span className="cat-overlay-items">800+ Items</span>
                        </div>
                      </div>

                      <div className="admin-form-group" style={{ marginTop: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                          <label className="admin-form-label" style={{ margin: 0 }}>Image URL (650x450)</label>
                          <label className="admin-file-upload-badge" title="Upload image file">
                            <UploadCloud size={13} />
                            <span>Upload File</span>
                            <input
                              type="file"
                              accept="image/*"
                              style={{ display: 'none' }}
                              onChange={e => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onload = ev => {
                                    if (typeof ev.target.result === 'string') {
                                      handleUpdateCategoryImage('accessories', ev.target.result);
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                          </label>
                        </div>
                        <input
                          type="text"
                          className="admin-form-input"
                          value={mediaData.categoryImages?.accessories?.startsWith('data:image') ? '[Uploaded Local File]' : (mediaData.categoryImages?.accessories || '')}
                          onChange={e => handleUpdateCategoryImage('accessories', e.target.value)}
                          placeholder="https://... or upload file"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ------------------------------------------------------- */}
              {/* SUB-TAB 3: NEWSLETTER & ANNOUNCEMENT                     */}
              {/* ------------------------------------------------------- */}
              {activeMediaSubSection === 'banners' && (
                <div className="admin-banners-editor-container">
                  {/* Newsletter Card */}
                  <div className="admin-panel-card" style={{ marginBottom: '2rem' }}>
                    <div className="admin-panel-header">
                      <div>
                        <h3 className="admin-panel-title">Newsletter Background Banner</h3>
                        <p className="admin-panel-subtitle">
                          Custom background artwork behind the email subscription invitation.
                        </p>
                      </div>
                      {mediaData.newsletterImage && (
                        <button
                          className="admin-link-btn"
                          onClick={() => setMediaData(prev => ({ ...prev, newsletterImage: '' }))}
                        >
                          Reset to Default Atelier Photo
                        </button>
                      )}
                    </div>

                    <div className="admin-newsletter-preview-frame">
                      <div
                        className="admin-newsletter-bg"
                        style={{
                          backgroundImage: `url(${mediaData.newsletterImage || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1400&q=80'})`
                        }}
                      />
                      <div className="admin-newsletter-overlay" />
                      <div className="admin-newsletter-dummy-content">
                        <h3>Stay tune with us for latest collection update</h3>
                        <p>Subscribe to receive exclusive private atelier drops & previews.</p>
                        <div className="admin-dummy-input-row">
                          <div className="admin-dummy-input">Enter email here</div>
                          <div className="admin-dummy-btn">Submit</div>
                        </div>
                      </div>
                    </div>

                    <div className="admin-form-group" style={{ marginTop: '1.2rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                        <label className="admin-form-label" style={{ margin: 0 }}>Custom Newsletter Background Image</label>
                        <label className="admin-file-upload-badge" title="Upload image file">
                          <UploadCloud size={13} />
                          <span>Upload File</span>
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={e => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = ev => {
                                  if (typeof ev.target.result === 'string') {
                                    setMediaData(prev => ({ ...prev, newsletterImage: ev.target.result }));
                                  }
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                      </div>
                      <input
                        type="text"
                        className="admin-form-input"
                        value={mediaData.newsletterImage?.startsWith('data:image') ? '[Uploaded Local File]' : (mediaData.newsletterImage || '')}
                        onChange={e => setMediaData(prev => ({ ...prev, newsletterImage: e.target.value }))}
                        placeholder="Leave blank to use default boutique portrait, or paste custom URL (1400x500)"
                      />
                    </div>
                  </div>

                  {/* Top Announcement Bar Card */}
                  <div className="admin-panel-card">
                    <div className="admin-panel-header">
                      <div>
                        <h3 className="admin-panel-title">Top Announcement Bar Text</h3>
                        <p className="admin-panel-subtitle">
                          Marquee headline displayed across the very top of the website.
                        </p>
                      </div>
                    </div>

                    {/* Live Announcement Bar Simulation */}
                    <div className="admin-announcement-simulation">
                      <Sparkles size={14} color="#0b0f19" />
                      <span>{mediaData.announcementText || 'Announcement text preview'}</span>
                    </div>

                    <div className="admin-form-group" style={{ marginTop: '1.2rem' }}>
                      <label className="admin-form-label">Announcement Content</label>
                      <input
                        type="text"
                        className="admin-form-input"
                        value={mediaData.announcementText || ''}
                        onChange={e => setMediaData(prev => ({ ...prev, announcementText: e.target.value }))}
                        placeholder="e.g. Eid & Spring Collection — Complimentary Nationwide Express Delivery Across Bangladesh..."
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ------------------------------------------------------- */}
              {/* SUB-TAB 4: CURATED PRESETS GALLERY                      */}
              {/* ------------------------------------------------------- */}
              {activeMediaSubSection === 'presets' && (
                <div className="admin-presets-gallery-container">
                  <div className="admin-editor-meta-bar">
                    <div>
                      <h3 className="admin-editor-title">Haute Couture Curated Image Presets</h3>
                      <p className="admin-editor-desc">
                        One-click royalty-free, ultra-luxury high-definition fashion photography ready to apply to any section.
                      </p>
                    </div>
                  </div>

                  <div className="admin-presets-grid">
                    {CURATED_PRESETS.map(preset => (
                      <div key={preset.id} className="admin-preset-card">
                        <div className="admin-preset-img-wrap">
                          <img src={preset.heroBg} alt={preset.name} className="admin-preset-img" />
                          <span className="admin-preset-name-badge">{preset.name}</span>
                        </div>

                        <div className="admin-preset-actions">
                          <button
                            className="admin-preset-apply-btn"
                            onClick={() => handleApplyPresetToSlide(0, preset)}
                            title="Apply as Main Hero Slide 1"
                          >
                            Set Hero Slide #1
                          </button>
                          <button
                            className="admin-preset-apply-btn"
                            onClick={() => handleApplyPresetToCategory('women', preset)}
                            title="Apply to Women's Category Card"
                          >
                            Set Women's Card
                          </button>
                          <button
                            className="admin-preset-apply-btn"
                            onClick={() => setMediaData(prev => ({ ...prev, newsletterImage: preset.heroBg }))}
                            title="Apply to Newsletter Background"
                          >
                            Set Newsletter
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      {/* ========================================================= */}
      {/* MODAL: ADD / EDIT ORDER                                   */}
      {/* ========================================================= */}
      {isOrderFormOpen && (
        <div
          className="admin-modal-backdrop"
          onClick={() => {
            setIsOrderFormOpen(false);
            setEditingOrder(null);
          }}
        >
          <div className="admin-modal-box user-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editingOrder ? `Edit Order ${editingOrder.orderId || ''}` : 'Add New Order'}</h3>
              <button
                type="button"
                className="admin-modal-close-btn"
                onClick={() => {
                  setIsOrderFormOpen(false);
                  setEditingOrder(null);
                }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitOrderForm} className="admin-product-form">
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Customer Name *</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    placeholder="e.g. MD Riyad Ahmed"
                    value={orderFormData.fullName}
                    onChange={(e) => setOrderFormData({ ...orderFormData, fullName: e.target.value })}
                    required
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Phone *</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    placeholder="+880 17..."
                    value={orderFormData.phone}
                    onChange={(e) => setOrderFormData({ ...orderFormData, phone: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Email</label>
                  <input
                    type="email"
                    className="admin-form-input"
                    placeholder="client@example.com"
                    value={orderFormData.email}
                    onChange={(e) => setOrderFormData({ ...orderFormData, email: e.target.value })}
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">City / District</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    placeholder="Dhaka"
                    value={orderFormData.city}
                    onChange={(e) => setOrderFormData({ ...orderFormData, city: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label className="admin-form-label">Delivery Address *</label>
                <input
                  type="text"
                  className="admin-form-input"
                  placeholder="House, Road, Area..."
                  value={orderFormData.address}
                  onChange={(e) => setOrderFormData({ ...orderFormData, address: e.target.value })}
                  required
                />
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Select Garment</label>
                  <select
                    className="admin-form-select"
                    value={orderFormData.productId}
                    onChange={(e) => handleOrderProductChange(e.target.value)}
                  >
                    <option value="">Custom Item</option>
                    {products.map((p) => (
                      <option key={p._id || p.id} value={p._id || p.id}>
                        {p.name} ({p.productCode || 'Piece'}) — BDT {Number(p.price || 0).toLocaleString()}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Item Name</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    placeholder="Garment name"
                    value={orderFormData.itemName}
                    onChange={(e) => setOrderFormData({ ...orderFormData, itemName: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    className="admin-form-input"
                    value={orderFormData.quantity}
                    onChange={(e) => setOrderFormData({ ...orderFormData, quantity: e.target.value })}
                    required
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Unit Price (BDT)</label>
                  <input
                    type="number"
                    min="0"
                    className="admin-form-input"
                    placeholder="4000"
                    value={orderFormData.unitPrice}
                    onChange={(e) => setOrderFormData({ ...orderFormData, unitPrice: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Payment Method</label>
                  <select
                    className="admin-form-select"
                    value={orderFormData.paymentMethod}
                    onChange={(e) => setOrderFormData({ ...orderFormData, paymentMethod: e.target.value })}
                  >
                    <option value="cod">COD</option>
                    <option value="bkash">bKash</option>
                    <option value="nagad">Nagad</option>
                    <option value="card">Card</option>
                    <option value="bank transfer">Bank Transfer</option>
                    <option value="cash">Cash</option>
                  </select>
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Fulfillment Status</label>
                  <select
                    className="admin-form-select"
                    value={orderFormData.status}
                    onChange={(e) => setOrderFormData({ ...orderFormData, status: e.target.value })}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => {
                    setIsOrderFormOpen(false);
                    setEditingOrder(null);
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary" disabled={isSubmittingOrder}>
                  {editingOrder ? (
                    <>
                      <Check size={16} /> Update Order
                    </>
                  ) : (
                    <>
                      <Plus size={16} /> Create Order (BDT {((Number(orderFormData.quantity) || 1) * (Number(orderFormData.unitPrice) || 0)).toLocaleString()})
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ADD MANUAL PAYMENT COLLECTION                      */}
      {/* ========================================================= */}
      {isAddPaymentModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsAddPaymentModalOpen(false)}>
          <div className="admin-modal-box user-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editingPaymentRow ? `Edit Payment ${editingPaymentRow.id}` : 'Add Payment Collection'}</h3>
              <button
                type="button"
                className="admin-modal-close-btn"
                onClick={() => {
                  setIsAddPaymentModalOpen(false);
                  setEditingPaymentRow(null);
                }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateManualPayment} className="admin-product-form">
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Order / Ref ID</label>
                  <div className="admin-searchable-select-wrap" ref={orderRefDropdownRef}>
                    <button
                      type="button"
                      className={`admin-form-input admin-searchable-select-trigger ${isOrderRefDropdownOpen ? 'open' : ''}`}
                      onClick={() => setIsOrderRefDropdownOpen((prev) => !prev)}
                    >
                      <span className={newPaymentForm.orderRef ? '' : 'admin-select-placeholder'}>
                        {newPaymentForm.orderRef || 'Select order or auto-generate...'}
                      </span>
                      <ChevronDown size={15} className={isOrderRefDropdownOpen ? 'rotate-180' : ''} />
                    </button>

                    {isOrderRefDropdownOpen && (
                      <div className="admin-searchable-select-menu">
                        <div className="admin-searchable-select-search">
                          <Search size={14} className="admin-search-icon" />
                          <input
                            type="text"
                            className="admin-searchable-select-input"
                            placeholder="Search order ID, customer, phone..."
                            value={orderRefSearch}
                            onChange={(e) => setOrderRefSearch(e.target.value)}
                            autoFocus
                          />
                          {orderRefSearch && (
                            <button
                              type="button"
                              className="admin-clear-search-btn"
                              onClick={() => setOrderRefSearch('')}
                            >
                              <X size={13} />
                            </button>
                          )}
                        </div>

                        <div className="admin-searchable-select-list">
                          <button
                            type="button"
                            className={`admin-searchable-select-option ${!newPaymentForm.orderRef ? 'active' : ''}`}
                            onClick={() => {
                              setNewPaymentForm((prev) => ({ ...prev, orderRef: '' }));
                              setOrderRefSearch('');
                              setIsOrderRefDropdownOpen(false);
                            }}
                          >
                            <span>Auto-generate Reference ID</span>
                            {!newPaymentForm.orderRef && <Check size={14} />}
                          </button>

                          {orderRefSearch.trim() && (
                            <button
                              type="button"
                              className="admin-searchable-select-option"
                              onClick={() => {
                                setNewPaymentForm((prev) => ({ ...prev, orderRef: orderRefSearch.trim() }));
                                setOrderRefSearch('');
                                setIsOrderRefDropdownOpen(false);
                              }}
                            >
                              <span>Use custom ref: <strong>{orderRefSearch.trim()}</strong></span>
                            </button>
                          )}

                          {orders
                            .filter((o) => {
                              const q = orderRefSearch.trim().toLowerCase();
                              if (!q) return true;
                              return (
                                (o.orderId || '').toLowerCase().includes(q) ||
                                (o.customer?.fullName || '').toLowerCase().includes(q) ||
                                (o.customer?.phone || '').toLowerCase().includes(q)
                              );
                            })
                            .map((o) => {
                              const refId = o.orderId || o._id;
                              const isSelected = newPaymentForm.orderRef === refId;
                              return (
                                <button
                                  key={refId}
                                  type="button"
                                  className={`admin-searchable-select-option ${isSelected ? 'active' : ''}`}
                                  onClick={() => handleSelectOrderForPayment(o)}
                                >
                                  <div className="admin-searchable-option-meta">
                                    <strong>{refId}</strong>
                                    <span>
                                      {o.customer?.fullName || 'Client'} • BDT {Number(o.total || 0).toLocaleString()}
                                    </span>
                                  </div>
                                  {isSelected && <Check size={14} />}
                                </button>
                              );
                            })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Date</label>
                  <input
                    type="date"
                    className="admin-form-input"
                    value={newPaymentForm.date}
                    onChange={(e) => setNewPaymentForm({ ...newPaymentForm, date: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Customer Name *</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    placeholder="e.g. Ayesha Rahman"
                    value={newPaymentForm.customerName}
                    onChange={(e) => setNewPaymentForm({ ...newPaymentForm, customerName: e.target.value })}
                    required
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Phone</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    placeholder="+880 17..."
                    value={newPaymentForm.phone}
                    onChange={(e) => setNewPaymentForm({ ...newPaymentForm, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Payment Method</label>
                  <select
                    className="admin-form-select"
                    value={newPaymentForm.method}
                    onChange={(e) => setNewPaymentForm({ ...newPaymentForm, method: e.target.value })}
                  >
                    <option value="COD">COD</option>
                    <option value="bKash">bKash</option>
                    <option value="Nagad">Nagad</option>
                    <option value="Card">Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Payment Status</label>
                  <select
                    className="admin-form-select"
                    value={newPaymentForm.status}
                    onChange={(e) => setNewPaymentForm({ ...newPaymentForm, status: e.target.value })}
                  >
                    <option value="Paid">Paid</option>
                    <option value="Partial">Partial</option>
                    <option value="Unpaid">Unpaid</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Total Amount (BDT) *</label>
                  <input
                    type="number"
                    min="1"
                    className="admin-form-input"
                    placeholder="e.g. 4000"
                    value={newPaymentForm.total}
                    onChange={(e) => setNewPaymentForm({ ...newPaymentForm, total: e.target.value })}
                    required
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Collected Amount (BDT)</label>
                  <input
                    type="number"
                    min="0"
                    className="admin-form-input"
                    placeholder={newPaymentForm.status === 'Paid' ? (newPaymentForm.total || 'Full amount') : 'e.g. 2000'}
                    value={newPaymentForm.status === 'Paid' ? newPaymentForm.total : newPaymentForm.collected}
                    onChange={(e) => setNewPaymentForm({ ...newPaymentForm, collected: e.target.value })}
                    disabled={newPaymentForm.status !== 'Partial'}
                  />
                </div>
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => setIsAddPaymentModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  {editingPaymentRow ? (
                    <>
                      <Check size={16} /> Update Payment
                    </>
                  ) : (
                    <>
                      <Plus size={16} /> Save Payment
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ADD NEW USER                                       */}
      {/* ========================================================= */}
      {isAddUserModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsAddUserModalOpen(false)}>
          <div className="admin-modal-box user-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editingUser ? 'Edit User' : 'Add New User'}</h3>
              <button
                type="button"
                className="admin-modal-close-btn"
                onClick={() => {
                  setIsAddUserModalOpen(false);
                  setEditingUser(null);
                }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="admin-product-form">
              {/* Profile Picture Upload */}
              <div className="admin-user-avatar-upload-row">
                <div className="admin-user-avatar-preview">
                  {newUserForm.avatar ? (
                    <img src={newUserForm.avatar} alt="Profile Preview" className="admin-user-avatar-img" />
                  ) : (
                    <span className="admin-user-avatar-initials">
                      {getUserInitials(newUserForm.name || 'User')}
                    </span>
                  )}
                </div>
                <div className="admin-user-avatar-controls">
                  <div className="admin-user-avatar-actions">
                    <label className="admin-btn-secondary admin-avatar-upload-label">
                      <Camera size={15} />
                      <span>{newUserForm.avatar ? 'Change Photo' : 'Upload Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleUserAvatarUpload}
                      />
                    </label>
                    {newUserForm.avatar && (
                      <button
                        type="button"
                        className="admin-btn-secondary admin-avatar-remove-btn"
                        onClick={() => setNewUserForm((prev) => ({ ...prev, avatar: '' }))}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    )}
                  </div>
                  <span className="admin-preview-hint">JPG, PNG or WebP — auto-cropped to square</span>
                </div>
              </div>

              <div className="admin-form-group">
                <label className="admin-form-label">Full Name *</label>
                <input
                  type="text"
                  className="admin-form-input"
                  placeholder="e.g. Ayesha Rahman"
                  value={newUserForm.name}
                  onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Username *</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    placeholder="e.g. tariq"
                    value={newUserForm.username}
                    onChange={(e) => setNewUserForm({ ...newUserForm, username: e.target.value })}
                    required
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Passcode</label>
                  <input
                    type="password"
                    className="admin-form-input"
                    placeholder="••••••••"
                    value={newUserForm.password}
                    onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Phone</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    placeholder="+880 17..."
                    value={newUserForm.phone}
                    onChange={(e) => setNewUserForm({ ...newUserForm, phone: e.target.value })}
                  />
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Email</label>
                  <input
                    type="email"
                    className="admin-form-input"
                    placeholder="staff@lubnakhanam.com"
                    value={newUserForm.email}
                    onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Role</label>
                  <select
                    className="admin-form-select"
                    value={newUserForm.role}
                    onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                  >
                    <option value="Super Admin">Super Admin</option>
                    <option value="Admin">Admin</option>
                    <option value="Manager">Manager</option>
                    <option value="Staff">Staff</option>
                  </select>
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Status</label>
                  <select
                    className="admin-form-select"
                    value={newUserForm.status}
                    onChange={(e) => setNewUserForm({ ...newUserForm, status: e.target.value })}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => setIsAddUserModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  {editingUser ? <><Check size={16} /> Update User</> : <><Plus size={16} /> Save User</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ADD / EDIT PRODUCT                                 */}
      {/* ========================================================= */}
      {(isAddModalOpen || editingProduct) && (
        <ProductFormModal
          isOpen={true}
          product={editingProduct}
          onClose={() => {
            setIsAddModalOpen(false);
            setEditingProduct(null);
          }}
          onSave={handleSaveProduct}
          isSubmitting={isSubmittingProduct}
          categoryTree={categoryTree}
        />
      )}

      {/* ========================================================= */}
      {/* MODAL: ADD NEW CATEGORY                                   */}
      {/* ========================================================= */}
      {isAddCategoryModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsAddCategoryModalOpen(false)}>
          <div className="admin-modal-box form-modal" style={{ maxWidth: '560px' }} onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div className="modal-title-cluster">
                <span className="order-modal-badge">CATEGORY ENGINE</span>
                <h3>Create New Category</h3>
              </div>
              <button className="admin-modal-close-btn" onClick={() => setIsAddCategoryModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="admin-product-form" style={{ padding: '1.5rem' }}>
              <div className="admin-form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="admin-form-label">Full Category Title *</label>
                <input
                  type="text"
                  className="admin-form-input"
                  value={newCategoryFormData.name}
                  onChange={e => setNewCategoryFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Bridal Couture or Winter Velvet"
                  required
                  autoFocus
                />
                <small style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '0.35rem', display: 'block' }}>
                  Displays on the storefront collection selector, sidebar filters, and navbar menus.
                </small>
              </div>

              <div className="admin-form-row" style={{ marginBottom: '1.25rem' }}>
                <div className="admin-form-group">
                  <label className="admin-form-label">Short Badge / Code</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    value={newCategoryFormData.shortName}
                    onChange={e => setNewCategoryFormData(prev => ({ ...prev, shortName: e.target.value }))}
                    placeholder="e.g. Bridal"
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Estimated Items Note</label>
                  <input
                    type="text"
                    className="admin-form-input"
                    value={newCategoryFormData.itemEstimate}
                    onChange={e => setNewCategoryFormData(prev => ({ ...prev, itemEstimate: e.target.value }))}
                    placeholder="e.g. 150+ Items"
                  />
                </div>
              </div>

              <div className="admin-form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="admin-form-label">Initial Subcategories (Comma Separated)</label>
                <textarea
                  rows="3"
                  className="admin-form-textarea"
                  value={newCategoryFormData.subcategories}
                  onChange={e => setNewCategoryFormData(prev => ({ ...prev, subcategories: e.target.value }))}
                  placeholder="e.g. Zari Lehengas, Embroidered Dupattas, Velvet Shawls"
                />
                <small style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '0.35rem', display: 'block' }}>
                  Separate multiple subcategories with commas. You can also add more subcategories individually anytime.
                </small>
              </div>

              <div className="admin-modal-footer" style={{ padding: 0, marginTop: '1rem' }}>
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => setIsAddCategoryModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-btn-primary"
                  disabled={isSubmittingCategory}
                >
                  <Plus size={16} />
                  <span>{isSubmittingCategory ? 'Creating...' : 'Create Category'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: DELETE CATEGORY CONFIRMATION                       */}
      {/* ========================================================= */}
      {deletingCategoryId && (
        <div className="admin-modal-backdrop" onClick={() => setDeletingCategoryId(null)}>
          <div className="admin-modal-box compact" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header alert">
              <AlertTriangle size={22} color="#ef4444" />
              <h3>Confirm Category Deletion</h3>
            </div>
            <p className="admin-modal-text">
              Are you sure you want to delete this category? Its nested subcategories and associations will also be removed from storefront filter options.
            </p>
            <div className="admin-modal-footer">
              <button
                className="admin-btn-secondary"
                onClick={() => setDeletingCategoryId(null)}
              >
                Cancel
              </button>
              <button
                className="admin-btn-danger"
                onClick={() => handleConfirmDeleteCategory(deletingCategoryId)}
              >
                Delete Category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: DELETE PRODUCT CONFIRMATION                        */}
      {/* ========================================================= */}
      {deletingProductId && (
        <div className="admin-modal-backdrop" onClick={() => setDeletingProductId(null)}>
          <div className="admin-modal-box compact" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header alert">
              <AlertTriangle size={22} color="#ef4444" />
              <h3>Confirm Product Deletion</h3>
            </div>
            <p className="admin-modal-text">
              Are you sure you want to remove this piece from the boutique catalog? This action will remove it from the online store.
            </p>
            <div className="admin-modal-footer">
              <button
                className="admin-btn-secondary"
                onClick={() => setDeletingProductId(null)}
              >
                Cancel
              </button>
              <button
                className="admin-btn-danger"
                onClick={() => handleConfirmDeleteProduct(deletingProductId)}
              >
                Delete Piece
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ORDER DETAILS INVOICE VIEW                         */}
      {/* ========================================================= */}
      {selectedOrderDetails && (
        <div className="admin-modal-backdrop" onClick={() => setSelectedOrderDetails(null)}>
          <div className="admin-modal-box large" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div className="order-modal-title-cluster">
                <span className="order-modal-badge">ORDER INVOICE</span>
                <h3>{selectedOrderDetails.orderId}</h3>
              </div>
              <button className="admin-modal-close-btn" onClick={() => setSelectedOrderDetails(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="order-modal-body">
              {/* Customer and Shipping Grid */}
              <div className="order-meta-grid">
                <div className="order-meta-col">
                  <h4>Customer Information</h4>
                  <p><strong>Name:</strong> {selectedOrderDetails.customer?.fullName}</p>
                  <p><strong>Phone:</strong> {selectedOrderDetails.customer?.phone}</p>
                  <p><strong>Email:</strong> {selectedOrderDetails.customer?.email}</p>
                </div>

                <div className="order-meta-col">
                  <h4>Delivery Address</h4>
                  {(() => {
                    const addr = formatCustomerAddress(selectedOrderDetails.customer);
                    return (
                      <>
                        <p><strong>Street Address:</strong> {addr.street}</p>
                        {selectedOrderDetails.customer?.apartment && (
                          <p><strong>Apartment:</strong> {selectedOrderDetails.customer.apartment}</p>
                        )}
                        {selectedOrderDetails.customer?.thana && (
                          <p><strong>Thana / Upazila:</strong> {selectedOrderDetails.customer.thana}</p>
                        )}
                        <p><strong>City / Division:</strong> {addr.location}</p>
                        <p><strong>Full Delivery Address:</strong> {addr.full}</p>
                        {selectedOrderDetails.customer?.deliveryNotes && (
                          <p><strong>Client Notes:</strong> {selectedOrderDetails.customer.deliveryNotes}</p>
                        )}
                      </>
                    );
                  })()}
                </div>

                <div className="order-meta-col">
                  <h4>Payment & Status</h4>
                  <p><strong>Method:</strong> {selectedOrderDetails.customer?.paymentMethod?.toUpperCase() || 'COD'}</p>
                  {selectedOrderDetails.customer?.paymentSenderNumber && (
                    <p><strong>Payment No:</strong> {selectedOrderDetails.customer.paymentSenderNumber}</p>
                  )}
                  {selectedOrderDetails.customer?.paymentTransactionId && (
                    <p><strong>TrxID:</strong> <code className="admin-code-chip">{selectedOrderDetails.customer.paymentTransactionId}</code></p>
                  )}
                  <p><strong>Current Status:</strong> <span className={`admin-status-badge ${selectedOrderDetails.status?.toLowerCase()}`}>{selectedOrderDetails.status || 'Pending'}</span></p>
                  <div style={{ marginTop: '0.8rem' }}>
                    <label style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'block', marginBottom: '0.3rem' }}>Advance Status:</label>
                    <select
                      className={`admin-status-select ${selectedOrderDetails.status?.toLowerCase()}`}
                      value={selectedOrderDetails.status || 'Pending'}
                      onChange={e => handleUpdateOrderStatus(selectedOrderDetails.orderId || selectedOrderDetails._id, e.target.value)}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Items List */}
              <h4 style={{ color: 'var(--gold-accent)', margin: '1.5rem 0 0.8rem' }}>Ordered Pieces</h4>
              <div className="order-items-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Garment</th>
                      <th>Size</th>
                      <th>Qty</th>
                      <th>Unit Price</th>
                      <th style={{ textAlign: 'right' }}>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedOrderDetails.items || []).map((item, idx) => {
                      const rowKey = `order-item-${selectedOrderDetails.orderId || selectedOrderDetails._id || 'inv'}-${idx}`;
                      const isExpanded = !!expandedMobileRows[rowKey];
                      return (
                      <tr key={idx} className={isExpanded ? 'mobile-expanded' : ''}>
                        <td
                          data-label="Garment"
                          className="admin-cell-primary"
                          onClick={() => toggleMobileRow(rowKey)}
                        >
                          <div className="admin-product-cell">
                            {item.image && (
                              <img src={item.image} alt={item.name} className="admin-table-thumb" />
                            )}
                            <div>
                              <span className="admin-table-prod-name">{item.name}</span>
                              <span className="admin-table-prod-sub">{item.productCode || 'Couture Piece'}</span>
                            </div>
                          </div>
                          <span className="admin-mobile-row-chevron" aria-hidden="true">
                            <ChevronDown size={16} />
                          </span>
                        </td>
                        <td data-label="Size">{item.size || 'Free Size'}</td>
                        <td data-label="Qty">{item.quantity || 1}</td>
                        <td data-label="Unit Price">BDT {Number(item.price || 0).toLocaleString()}</td>
                        <td data-label="Subtotal" style={{ textAlign: 'right', fontWeight: 600 }}>
                          BDT {(Number(item.price || 0) * (item.quantity || 1)).toLocaleString()}
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="admin-table-total-row">
                      <td colSpan="4" style={{ textAlign: 'right', fontWeight: 600, color: '#e2e8f0' }}>Grand Total:</td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--gold-accent)', fontSize: '1.1rem' }}>
                        BDT {Number(selectedOrderDetails.total || 0).toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                className="admin-btn-secondary"
                onClick={() => setSelectedOrderDetails(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// -----------------------------------------------------------------
// Sub-component: Add / Edit Product Modal
// -----------------------------------------------------------------
function ProductFormModal({ isOpen, product, onClose, onSave, isSubmitting, categoryTree = [] }) {
  const isEdit = Boolean(product && product._id);

  const activeCategories = useMemo(() => {
    if (categoryTree && categoryTree.length > 0) {
      return categoryTree.map(c => ({
        name: c.name,
        shortName: c.shortName || c.name,
        id: c.id,
        subcategories: c.subcategories ? c.subcategories.map(s => (typeof s === 'string' ? s : s.name)) : []
      }));
    }
    return DEFAULT_CATEGORIES.map(name => ({
      name,
      shortName: name,
      id: name.toLowerCase(),
      subcategories: SUBCATEGORY_MAP[name] || []
    }));
  }, [categoryTree]);

  const initialImages = useMemo(() => {
    if (Array.isArray(product?.images) && product.images.length > 0) {
      return product.images.map(img => (typeof img === 'string' ? img : img.url)).filter(Boolean);
    }
    if (product?.image) {
      return [product.image];
    }
    return ['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&auto=format&fit=crop&q=80'];
  }, [product]);

  const [formData, setFormData] = useState({
    _id: product?._id || '',
    name: product?.name || '',
    subtitle: product?.subtitle || '',
    category: product?.category || (activeCategories[0]?.name || 'Women'),
    parentCategory: product?.parentCategory || (activeCategories[0]?.shortName || 'Women'),
    subcategory: product?.subcategory || (activeCategories[0]?.subcategories?.[0] || ''),
    price: product?.price || '',
    originalPrice: product?.originalPrice || '',
    productCode: product?.productCode || `LK-${Math.floor(1000 + Math.random() * 9000)}`,
    stockCount: product?.stockCount !== undefined ? product.stockCount : 25,
    inStock: product?.inStock !== undefined ? product.inStock : true,
    badge: product?.badge || '',
    image: initialImages[0] || 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=800&auto=format&fit=crop&q=80',
    images: initialImages,
    description: product?.description || 'Exclusive haute couture piece crafted with premium silk and handcrafted detailing.',
  });

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [urlInput, setUrlInput] = useState('');
  const [urlWarning, setUrlWarning] = useState('');
  const [isVerifyingUrl, setIsVerifyingUrl] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadFileName, setUploadFileName] = useState('');

  // Global paste handler while modal is open: users can press Ctrl+V / Cmd+V anywhere
  useEffect(() => {
    const handleGlobalPaste = (e) => {
      // Don't intercept if user is typing in a text field unless clipboard has an image file
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type && items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            e.preventDefault();
            setUploadFileName(`Pasted-Image-${Date.now().toString().slice(-4)}.png`);
            const reader = new FileReader();
            reader.onload = (loadEvt) => {
              const dataUrl = loadEvt.target?.result;
              if (typeof dataUrl === 'string') {
                setFormData(prev => {
                  const currentList = Array.isArray(prev.images) && prev.images.length > 0 ? prev.images : [];
                  const newImages = [...currentList, dataUrl];
                  return {
                    ...prev,
                    images: newImages,
                    image: newImages[0] || ''
                  };
                });
                setImageError(false);
                setUrlWarning('');
              }
            };
            reader.readAsDataURL(file);
            return;
          }
        }
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, []);

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []).filter(f => f.type.startsWith('image/'));
    if (!files.length) return;

    setUploadFileName(`${files.length} photo${files.length > 1 ? 's' : ''} uploaded`);
    let loadedCount = 0;
    const readUrls = [];

    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (loadEvt) => {
        const dataUrl = loadEvt.target?.result;
        if (typeof dataUrl === 'string') {
          readUrls.push(dataUrl);
        }
        loadedCount++;
        if (loadedCount === files.length) {
          setFormData(prev => {
            const currentList = Array.isArray(prev.images) && prev.images.length > 0 ? prev.images : [];
            const newImages = [...currentList, ...readUrls];
            return {
              ...prev,
              images: newImages,
              image: newImages[0] || ''
            };
          });
          setImageError(false);
          setUrlWarning('');
        }
      };
      reader.readAsDataURL(file);
    });
    // Reset file input value so selecting the same file again triggers onChange
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer?.files || []).filter(f => f.type.startsWith('image/'));
    if (!files.length) return;

    setUploadFileName(`${files.length} photo${files.length > 1 ? 's' : ''} dropped`);
    let loadedCount = 0;
    const readUrls = [];

    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (loadEvt) => {
        const dataUrl = loadEvt.target?.result;
        if (typeof dataUrl === 'string') {
          readUrls.push(dataUrl);
        }
        loadedCount++;
        if (loadedCount === files.length) {
          setFormData(prev => {
            const currentList = Array.isArray(prev.images) && prev.images.length > 0 ? prev.images : [];
            const newImages = [...currentList, ...readUrls];
            return {
              ...prev,
              images: newImages,
              image: newImages[0] || ''
            };
          });
          setImageError(false);
          setUrlWarning('');
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type && items[i].type.startsWith('image/')) {
        const file = items[i].getAsFile();
        if (file) {
          e.preventDefault();
          setUploadFileName(`Pasted-Image-${Date.now().toString().slice(-4)}.png`);
          const reader = new FileReader();
          reader.onload = (loadEvt) => {
            const dataUrl = loadEvt.target?.result;
            if (typeof dataUrl === 'string') {
              setFormData(prev => {
                const currentList = Array.isArray(prev.images) && prev.images.length > 0 ? prev.images : [];
                const newImages = [...currentList, dataUrl];
                return {
                  ...prev,
                  images: newImages,
                  image: newImages[0] || ''
                };
              });
              setImageError(false);
              setUrlWarning('');
            }
          };
          reader.readAsDataURL(file);
          return;
        }
      }
    }
  };

  const handleAddImageUrl = (e) => {
    if (e) e.preventDefault();
    const raw = urlInput.trim();
    if (!raw) return;

    setUrlWarning('');

    let clean = raw.replace(/^['"]|['"]$/g, '').replace(/^\/+/, '');
    if (!clean.startsWith('http://') && !clean.startsWith('https://') && !clean.startsWith('data:')) {
      clean = 'https://' + clean;
    }
    const gDriveMatch = clean.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (gDriveMatch && gDriveMatch[1]) {
      clean = `https://drive.google.com/uc?export=view&id=${gDriveMatch[1]}`;
    }
    if (clean.includes('dropbox.com')) {
      clean = clean.replace('www.dropbox.com', 'dl.dropboxusercontent.com').replace('?dl=0', '');
    }

    // Pre-test if this URL actually resolves to an image file
    setIsVerifyingUrl(true);
    const testImg = new Image();
    testImg.onload = () => {
      setIsVerifyingUrl(false);
      setFormData(prev => {
        const currentList = Array.isArray(prev.images) && prev.images.length > 0 ? prev.images : [];
        const newImages = [...currentList, clean];
        return {
          ...prev,
          images: newImages,
          image: newImages[0] || ''
        };
      });
      setUrlInput('');
      setImageError(false);
      setUrlWarning('');
    };
    testImg.onerror = () => {
      setIsVerifyingUrl(false);
      setUrlWarning(clean);
    };
    testImg.src = clean;
  };

  const handleDeleteImage = (indexToDelete, e) => {
    e?.stopPropagation?.();
    setFormData(prev => {
      const currentList = Array.isArray(prev.images) ? prev.images : [];
      const newImages = currentList.filter((_, idx) => idx !== indexToDelete);
      return {
        ...prev,
        images: newImages,
        image: newImages[0] || ''
      };
    });
    if (activeImageIdx >= indexToDelete && activeImageIdx > 0) {
      setActiveImageIdx(activeImageIdx - 1);
    }
  };

  const handleSetCover = (coverIndex, e) => {
    e?.stopPropagation?.();
    setFormData(prev => {
      const currentList = Array.isArray(prev.images) ? prev.images : [];
      const target = currentList[coverIndex];
      const remaining = currentList.filter((_, idx) => idx !== coverIndex);
      const newImages = [target, ...remaining];
      return {
        ...prev,
        images: newImages,
        image: newImages[0] || ''
      };
    });
    setActiveImageIdx(0);
  };

  const availableSubcategories = useMemo(() => {
    const catVal = (formData.category || '').toLowerCase();
    const matched = activeCategories.find(c =>
      c.name.toLowerCase() === catVal ||
      c.shortName.toLowerCase() === catVal ||
      c.id.toLowerCase() === catVal
    );
    if (matched && matched.subcategories && matched.subcategories.length > 0) {
      return matched.subcategories;
    }
    return SUBCATEGORY_MAP[formData.category] || ['Standard'];
  }, [formData.category, activeCategories]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleCategoryChange = (e) => {
    const newCat = e.target.value;
    const catVal = newCat.toLowerCase();
    const matched = activeCategories.find(c =>
      c.name.toLowerCase() === catVal ||
      c.shortName.toLowerCase() === catVal ||
      c.id.toLowerCase() === catVal
    );
    const subs = matched?.subcategories || [];
    setFormData(prev => ({
      ...prev,
      category: newCat,
      parentCategory: matched ? (matched.shortName || matched.name) : newCat,
      subcategory: subs.length > 0 ? subs[0] : ''
    }));
  };

  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div className="admin-modal-box form-modal" onClick={e => e.stopPropagation()}>
        <div className="admin-modal-header">
          <div className="modal-title-cluster">
            <span className="order-modal-badge">{isEdit ? 'UPDATE GARMENT' : 'NEW COLLECTION PIECE'}</span>
            <h3>{isEdit ? `Edit: ${formData.name}` : 'Add Piece to Boutique Catalog'}</h3>
          </div>
          <button className="admin-modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={e => onSave(e, formData, isEdit)} className="admin-product-form">
          <div className="admin-form-grid">
            {/* Left Column: Form Fields */}
            <div className="admin-form-left-col">
              <div className="admin-form-group">
                <label className="admin-form-label">Garment Title *</label>
                <input
                  type="text"
                  name="name"
                  className="admin-form-input"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Royal Emerald Velvet Kaftan"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-form-label">Subtitle / Styling Note</label>
                <input
                  type="text"
                  name="subtitle"
                  className="admin-form-input"
                  value={formData.subtitle}
                  onChange={handleChange}
                  placeholder="e.g. Pure Silk with Zardozi Work"
                />
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Category *</label>
                  <select
                    name="category"
                    className="admin-form-select"
                    value={formData.category}
                    onChange={handleCategoryChange}
                  >
                    {activeCategories.map(cat => (
                      <option key={cat.id || cat.name} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Subcategory</label>
                  <select
                    name="subcategory"
                    className="admin-form-select"
                    value={formData.subcategory}
                    onChange={handleChange}
                  >
                    {availableSubcategories.map(sub => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Price (BDT) *</label>
                  <input
                    type="number"
                    name="price"
                    className="admin-form-input"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="e.g. 2400"
                    min="0"
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Original Price (BDT)</label>
                  <input
                    type="number"
                    name="originalPrice"
                    className="admin-form-input"
                    value={formData.originalPrice}
                    onChange={handleChange}
                    placeholder="e.g. 2800 (Optional strike-through)"
                    min="0"
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Product Code</label>
                  <input
                    type="text"
                    name="productCode"
                    className="admin-form-input"
                    value={formData.productCode}
                    onChange={handleChange}
                    placeholder="LK-EMERALD-01"
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Stock Quantity</label>
                  <input
                    type="number"
                    name="stockCount"
                    className="admin-form-input"
                    value={formData.stockCount}
                    onChange={handleChange}
                    min="0"
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Boutique Badge</label>
                  <input
                    type="text"
                    name="badge"
                    className="admin-form-input"
                    value={formData.badge}
                    onChange={handleChange}
                    placeholder="e.g. New Season, Best Seller, Limited Edition"
                  />
                </div>

                <div className="admin-form-group checkbox-group">
                  <label className="admin-checkbox-label">
                    <input
                      type="checkbox"
                      name="inStock"
                      checked={formData.inStock}
                      onChange={handleChange}
                    />
                    <span>Available In Stock</span>
                  </label>
                </div>
              </div>

              <div className="admin-form-group">
                <label className="admin-form-label">Garment Description</label>
                <textarea
                  name="description"
                  rows="3"
                  className="admin-form-textarea"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Detail the fabric, embroidery, occasion suitability, and care instructions..."
                />
              </div>
            </div>

            {/* Right Column: Multi-Image Gallery Manager */}
            <div className="admin-form-right-col" onPaste={handlePaste}>
              <div className="admin-form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <label className="admin-form-label" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <ImageIcon size={14} color="#facc15" />
                    <span>Product Gallery ({formData.images?.length || 0} Photos)</span>
                  </label>
                  <label className="admin-file-upload-badge" title="Upload multiple photos from your computer">
                    <UploadCloud size={13} />
                    <span>Upload Photos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      style={{ display: 'none' }}
                      onChange={handleFileUpload}
                    />
                  </label>
                </div>

                {/* Direct URL input with Add button */}
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <input
                    type="text"
                    className="admin-form-input"
                    value={urlInput}
                    onChange={(e) => { setUrlInput(e.target.value); setUrlWarning(''); }}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddImageUrl(); } }}
                    placeholder="Paste direct image link (.jpg, .png) or press Ctrl+V"
                  />
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    onClick={handleAddImageUrl}
                    disabled={isVerifyingUrl}
                    style={{ padding: '0 0.8rem', whiteSpace: 'nowrap', fontSize: '0.78rem', height: 'auto', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                  >
                    {isVerifyingUrl ? <RefreshCw size={13} className="animate-spin" /> : <Plus size={14} />}
                    <span>{isVerifyingUrl ? 'Checking...' : 'Add'}</span>
                  </button>
                </div>

                {/* Clear Webpage vs Image Explanation Banner */}
                {urlWarning && (
                  <div className="admin-url-warning-card">
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
                      <AlertTriangle size={18} color="#f59e0b" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <div style={{ flex: 1 }}>
                        <h5 style={{ margin: '0 0 0.25rem 0', color: '#fef3c7', fontSize: '0.82rem', fontWeight: 600 }}>
                          Webpage Link Detected (Not an Image File)
                        </h5>
                        <p style={{ margin: '0 0 0.5rem 0', color: '#cbd5e1', fontSize: '0.74rem', lineHeight: '1.4' }}>
                          <code style={{ background: 'rgba(0,0,0,0.3)', padding: '1px 4px', borderRadius: '4px', color: '#fca5a5' }}>
                            {urlWarning.length > 50 ? urlWarning.slice(0, 50) + '...' : urlWarning}
                          </code> is a website page (HTML), not a picture file. Web browsers cannot display a website as a photo.
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', background: 'rgba(0,0,0,0.3)', padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.73rem', color: '#e2e8f0' }}>
                          <div><strong>Option 1 (Fastest):</strong> On that website, <strong>Right-click on the image</strong> &rarr; click <strong>"Copy Image"</strong> &rarr; then press <strong>Ctrl+V</strong> (or Cmd+V) anywhere on this screen!</div>
                          <div><strong>Option 2:</strong> <strong>Right-click on the image</strong> &rarr; click <strong>"Save Image As..."</strong> &rarr; then click the <strong>"Upload Photos"</strong> button above.</div>
                          <div><strong>Option 3:</strong> <strong>Right-click on the image</strong> &rarr; choose <strong>"Copy Image Address"</strong> (it must end with .jpg, .png, or .webp) instead of the browser URL bar.</div>
                        </div>
                      </div>
                      <button type="button" onClick={() => setUrlWarning('')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '2px' }}>
                        <X size={15} />
                      </button>
                    </div>
                  </div>
                )}

                {uploadFileName && (
                  <span className="admin-upload-success-text" style={{ marginTop: '0.3rem' }}>
                    <Check size={12} color="#10b981" /> {uploadFileName}
                  </span>
                )}
              </div>

              {/* Main Preview Box */}
              <div className="admin-image-preview-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <label className="admin-form-label" style={{ margin: 0 }}>
                    {activeImageIdx === 0 ? '★ Cover Image (Shown on Catalog Cards)' : `Angle / Detail #${activeImageIdx + 1}`}
                  </label>
                  {imageError && (
                    <span className="admin-preview-error-tag">
                      <AlertTriangle size={12} /> Link cannot be displayed
                    </span>
                  )}
                </div>

                {(() => {
                  const activeImgUrl = (formData.images && formData.images[activeImageIdx]) || formData.image || '';
                  const isWebpageUrl = activeImgUrl && !activeImgUrl.startsWith('data:image') && !activeImgUrl.match(/\.(jpg|jpeg|png|webp|gif|svg|avif)($|\?)/i);

                  return (
                    <div
                      className={`admin-preview-frame ${isDragging ? 'is-dragging' : ''} ${imageError ? 'has-error' : ''}`}
                      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      title="Drag & drop multiple image files here"
                      style={{ minHeight: '220px', position: 'relative' }}
                    >
                      {imageError || !activeImgUrl ? (
                        <div className="admin-preview-error-content" style={{ padding: '1rem' }}>
                          <AlertTriangle size={34} color="#f87171" style={{ opacity: 0.9, marginBottom: '0.4rem' }} />
                          <h4 style={{ color: '#fca5a5', fontSize: '0.88rem', margin: '0 0 0.3rem 0' }}>
                            {isWebpageUrl ? 'Webpage Address Cannot Be Displayed' : 'Image Failed to Load'}
                          </h4>
                          <p style={{ color: '#94a3b8', fontSize: '0.74rem', lineHeight: '1.4', margin: '0 0 0.7rem 0', maxWidth: '340px' }}>
                            {isWebpageUrl
                              ? 'You entered a website URL instead of a picture file. Please upload the photo from your device or copy the image directly.'
                              : 'The link is broken or blocks external website previews.'}
                          </p>
                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                            <label className="admin-btn-secondary" style={{ cursor: 'pointer', padding: '0.4rem 0.8rem', fontSize: '0.78rem' }}>
                              <UploadCloud size={14} /> Upload from Computer
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                style={{ display: 'none' }}
                                onChange={handleFileUpload}
                              />
                            </label>
                            {formData.images?.length > 0 && (
                              <button
                                type="button"
                                className="admin-btn-secondary"
                                onClick={(e) => handleDeleteImage(activeImageIdx, e)}
                                style={{ padding: '0.4rem 0.8rem', fontSize: '0.78rem', color: '#fca5a5', borderColor: 'rgba(239, 68, 68, 0.4)' }}
                              >
                                <Trash2 size={13} /> Remove Broken Link
                              </button>
                            )}
                          </div>
                        </div>
                      ) : (
                        <>
                          <img
                            src={activeImgUrl}
                            alt={`Photo ${activeImageIdx + 1}`}
                            className="admin-preview-img"
                            onLoad={() => setImageError(false)}
                            onError={() => {
                              if (activeImgUrl && !activeImgUrl.startsWith('data:image')) {
                                setImageError(true);
                              }
                            }}
                          />
                          {activeImageIdx === 0 && (
                            <span className="admin-preview-badge" style={{ background: '#facc15', color: '#0b0f19', fontWeight: 700 }}>
                              ★ MAIN COVER
                            </span>
                          )}
                          {formData.badge && activeImageIdx !== 0 && (
                            <span className="admin-preview-badge">{formData.badge}</span>
                          )}

                          {/* Carousel Arrow Navigation */}
                          {formData.images?.length > 1 && (
                            <div className="admin-preview-nav-arrows">
                              <button
                                type="button"
                                className="admin-preview-arrow-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveImageIdx(prev => (prev > 0 ? prev - 1 : formData.images.length - 1));
                                }}
                                title="Previous photo"
                              >
                                <ChevronLeft size={16} />
                              </button>
                              <button
                                type="button"
                                className="admin-preview-arrow-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveImageIdx(prev => (prev < formData.images.length - 1 ? prev + 1 : 0));
                                }}
                                title="Next photo"
                              >
                                <ChevronRight size={16} />
                              </button>
                            </div>
                          )}

                          {formData.images?.length > 1 && (
                            <span className="admin-preview-counter">
                              {activeImageIdx + 1} / {formData.images.length}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  );
                })()}

                {/* Multi-Image Thumbnails Strip */}
                <div className="admin-multi-image-section">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      All Angles & Looks
                    </span>
                    {formData.images?.length > 1 && (
                      <span style={{ fontSize: '0.68rem', color: '#64748b' }}>
                        Hover thumbnail to set cover or delete
                      </span>
                    )}
                  </div>

                  <div className="admin-thumbnails-strip">
                    {(formData.images || []).map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className={`admin-thumb-card ${activeImageIdx === idx ? 'active' : ''}`}
                        onClick={() => { setActiveImageIdx(idx); setImageError(false); }}
                        title={idx === 0 ? 'Main Cover photo' : 'Click to preview'}
                      >
                        <img
                          src={imgUrl}
                          alt=""
                          className="admin-thumb-img"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            if (e.currentTarget.nextSibling) {
                              e.currentTarget.nextSibling.style.display = 'flex';
                            }
                          }}
                        />
                        <div className="admin-thumb-broken-fallback" style={{ display: 'none' }}>
                          <AlertTriangle size={14} color="#f87171" />
                          <span style={{ fontSize: '0.55rem', color: '#fca5a5', marginTop: '2px' }}>Link Error</span>
                        </div>
                        {idx === 0 ? (
                          <div className="admin-thumb-cover-badge">COVER</div>
                        ) : (
                          <button
                            type="button"
                            className="admin-thumb-make-cover-btn"
                            onClick={(e) => handleSetCover(idx, e)}
                            title="Set as Main Cover photo"
                          >
                            <Star size={10} fill="#facc15" />
                          </button>
                        )}
                        <button
                          type="button"
                          className="admin-thumb-delete-btn"
                          onClick={(e) => handleDeleteImage(idx, e)}
                          title="Delete photo"
                        >
                          <Trash2 size={10} />
                        </button>
                      </div>
                    ))}

                    {/* "+ Add" Tile in the strip */}
                    <label className="admin-thumb-add-tile" title="Upload more photos">
                      <Plus size={16} />
                      <span>Add</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        style={{ display: 'none' }}
                        onChange={handleFileUpload}
                      />
                    </label>
                  </div>

                  <div className="admin-preview-hints-wrap" style={{ marginTop: '0.2rem' }}>
                    <span className="admin-preview-hint">
                      💡 <strong>Pro Tip:</strong> Copy any image from any website (Right-click &rarr; "Copy Image") and press <strong>Ctrl+V</strong> or <strong>Cmd+V</strong> here to paste it instantly!
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="admin-modal-footer">
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="admin-btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <RefreshCw size={15} className="animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <Check size={16} /> {isEdit ? 'Update Product' : 'Add to Catalog'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
