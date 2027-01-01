/**
 * High Fashion Haute Couture Category Taxonomy for Lubna Khanam
 * Structured according to the 4 main collections: Women, Men, Kids, Accessories
 * with dedicated haute couture subcategories.
 */

export const CATEGORY_TREE = [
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

/**
 * Checks if a product matches a category or subcategory selection
 */
export function productMatchesCategory(product, selectedCategory, tree = CATEGORY_TREE) {
  if (!selectedCategory || selectedCategory === 'All') return true;

  const target = selectedCategory.toLowerCase().trim();
  const prodCat = (product.category || '').toLowerCase().trim();
  const prodParent = (product.parentCategory || '').toLowerCase().trim();
  const prodSub = (product.subcategory || '').toLowerCase().trim();

  // 1. Direct exact or substring matches on subcategory / category / parentCategory
  if (prodParent && prodParent === target) return true;
  if (prodCat && prodCat === target) return true;
  if (prodSub && prodSub === target) return true;

  // 2. Check standard parent collections
  if (target === 'women' || target === "for women's" || target === "women's" || target === 'woman') {
    return prodParent === 'women' || ['abayas', 'modest dresses', 'occasion wear', 'scarves & hijabs', 'women'].includes(prodCat);
  }
  if (target === 'men' || target === "for men's" || target === "men's" || target === 'man') {
    return prodParent === 'men' || prodCat === 'men';
  }
  if (target === 'kids' || target === 'for kids' || target === "kids'" || target === 'kid') {
    return prodParent === 'kids' || prodCat === 'kids';
  }
  if (target === 'accessories' || target === 'accessory') {
    return prodParent === 'accessories' || prodCat === 'accessories';
  }

  // 3. Check against dynamic categories in current tree
  const activeTree = Array.isArray(tree) && tree.length > 0 ? tree : CATEGORY_TREE;
  const matchedGroup = activeTree.find(g => 
    (g.name && g.name.toLowerCase() === target) ||
    (g.shortName && g.shortName.toLowerCase() === target) ||
    (g.id && g.id.toLowerCase() === target)
  );

  if (matchedGroup) {
    const groupId = (matchedGroup.id || '').toLowerCase();
    const groupName = (matchedGroup.name || '').toLowerCase();
    const groupShort = (matchedGroup.shortName || '').toLowerCase();

    if (prodParent === groupId || prodParent === groupName || prodParent === groupShort) return true;
    if (prodCat === groupId || prodCat === groupName || prodCat === groupShort) return true;

    // Also match if product has any subcategory belonging to this matched category group
    if (matchedGroup.subcategories && matchedGroup.subcategories.some(s => {
      const sName = (s.name || '').toLowerCase();
      const sKey = (s.matchKey || '').toLowerCase();
      return prodSub === sName || prodSub === sKey || prodCat === sName || prodCat === sKey;
    })) {
      return true;
    }
  }

  // 4. Match against taxonomy subcategory definitions (including legacyMatch)
  for (const group of activeTree) {
    for (const sub of (group.subcategories || [])) {
      const subName = (sub.name || '').toLowerCase();
      const matchKey = (sub.matchKey || '').toLowerCase();
      const legacyMatch = (sub.legacyMatch || '').toLowerCase();

      if (target === subName || target === matchKey) {
        if (prodSub === subName || prodSub === matchKey) return true;
        if (prodCat === subName || prodCat === matchKey) return true;
        if (legacyMatch && prodCat === legacyMatch) return true;
      }
    }
  }

  // 5. Fallback substring matching
  if (prodSub && (prodSub.includes(target) || target.includes(prodSub))) {
    return true;
  }
  if (prodCat && (prodCat.includes(target) || target.includes(prodCat))) {
    return true;
  }

  return false;
}

/**
 * Checks if a product matches either selectedSubcategories (multi-select) or selectedCategory
 */
export function productsMatchCategoryFilter(product, selectedCategory, selectedSubcategories = [], tree = CATEGORY_TREE) {
  if (selectedSubcategories && selectedSubcategories.length > 0) {
    return selectedSubcategories.some((sub) => productMatchesCategory(product, sub, tree));
  }
  return productMatchesCategory(product, selectedCategory, tree);
}

