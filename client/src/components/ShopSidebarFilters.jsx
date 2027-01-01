import React, { useState, useEffect } from 'react';
import { SlidersHorizontal, RotateCcw, ChevronDown, ChevronRight, Check, X } from 'lucide-react';
import { CATEGORY_TREE, productMatchesCategory } from '../constants/categories';

export default function ShopSidebarFilters({
  selectedCategory = 'All',
  onSelectCategory,
  selectedSubcategories = [],
  onToggleSubcategory,
  minPrice = 0,
  maxPrice = null,
  onPriceChange,
  products = [],
  allProducts = [],
  categoryTree = CATEGORY_TREE,
  onResetFilters,
  onCloseMobile,
  totalMatches,
  className = ''
}) {
  const activeCategoryTree = Array.isArray(categoryTree) && categoryTree.length > 0 ? categoryTree : CATEGORY_TREE;

  // Master product catalog to ensure counts never drop to 0
  const masterList = (allProducts && allProducts.length > 0) ? allProducts : products;

  // Single active expanded group (collapsed by default: null; only 1 can be open at a time)
  const [activeExpandedGroup, setActiveExpandedGroup] = useState(null);

  // Writable From & To price inputs
  const [minInput, setMinInput] = useState(minPrice > 0 ? String(minPrice) : '');
  const [maxInput, setMaxInput] = useState(maxPrice !== null && maxPrice !== undefined ? String(maxPrice) : '');

  // Keep local inputs in sync when price is reset or updated externally
  useEffect(() => {
    setMinInput(minPrice > 0 ? String(minPrice) : '');
  }, [minPrice]);

  useEffect(() => {
    setMaxInput(maxPrice !== null && maxPrice !== undefined ? String(maxPrice) : '');
  }, [maxPrice]);

  const handleMinInputChange = (e) => {
    const val = e.target.value;
    setMinInput(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) {
      onPriceChange(num, maxPrice);
    } else if (val === '') {
      onPriceChange(0, maxPrice);
    }
  };

  const handleMaxInputChange = (e) => {
    const val = e.target.value;
    setMaxInput(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) {
      onPriceChange(minPrice, num);
    } else if (val === '') {
      onPriceChange(minPrice, null);
    }
  };

  const toggleGroup = (groupId, e) => {
    if (e) e.stopPropagation();
    setActiveExpandedGroup((prev) => (prev === groupId ? null : groupId));
  };

  // Compute total count
  const totalAllCount = masterList.length > 0 ? masterList.length : 20;

  // Compute count for parent categories
  const getParentCount = (group) => {
    if (!masterList || masterList.length === 0) return group.defaultCount || 0;
    const matchCount = masterList.filter((p) => 
      productMatchesCategory(p, group.name, activeCategoryTree) || 
      productMatchesCategory(p, group.shortName || '', activeCategoryTree) ||
      productMatchesCategory(p, group.id, activeCategoryTree)
    ).length;
    return matchCount > 0 ? matchCount : (group.defaultCount || 0);
  };

  // Compute count for a specific subcategory
  const getSubCount = (sub) => {
    if (!masterList || masterList.length === 0) return sub.defaultCount || 0;
    const matchCount = masterList.filter((p) => 
      productMatchesCategory(p, sub.name, activeCategoryTree) || 
      productMatchesCategory(p, sub.matchKey || '', activeCategoryTree)
    ).length;
    return matchCount > 0 ? matchCount : (sub.defaultCount || 0);
  };

  const isFiltered =
    selectedCategory !== 'All' ||
    (selectedSubcategories && selectedSubcategories.length > 0) ||
    minPrice > 0 ||
    (maxPrice !== null && maxPrice !== undefined);

  return (
    <aside className={`shop-sidebar-filters ${className}`} aria-label="Product Filters">
      {/* Filters Header */}
      <div className="filter-sidebar-header">
        <div className="filter-header-left">
          <SlidersHorizontal size={17} className="filter-header-icon" />
          <h3 className="filter-header-title">Filters</h3>
        </div>
        <div className="filter-header-actions">
          {isFiltered && (
            <button 
              type="button"
              className="filter-reset-btn" 
              onClick={onResetFilters}
              title="Reset all filters"
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          )}
          {onCloseMobile && (
            <button
              type="button"
              className="filter-mobile-close-btn"
              onClick={onCloseMobile}
              aria-label="Close filters"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Category Section - Collapsed by Default, Accordion Style (Single Dropdown Active) */}
      <div className="filter-sidebar-section">
        <div className="filter-section-header-row">
          <h4 className="filter-section-title">Category</h4>
          <span className="filter-section-badge">Haute Couture</span>
        </div>

        <div className="filter-categories-tree">
          {/* "All Collections" Option */}
          <button
            type="button"
            className={`filter-category-item filter-all-item ${
              selectedCategory === 'All' && selectedSubcategories.length === 0 ? 'active' : ''
            }`}
            onClick={() => onSelectCategory('All')}
            aria-pressed={selectedCategory === 'All' && selectedSubcategories.length === 0}
          >
            <div className="filter-cat-name-row">
              <span className="filter-custom-radio">
                {selectedCategory === 'All' && selectedSubcategories.length === 0 && (
                  <span className="filter-radio-dot" />
                )}
              </span>
              <span className="filter-cat-label">All Collections</span>
            </div>
            <span className="filter-cat-count" title={`${totalAllCount} items available`}>
              {totalAllCount}
            </span>
          </button>

          {/* Dynamic Categories */}
          {activeCategoryTree.map((group) => {
            const isGroupSelected =
              (selectedCategory === group.name ||
                selectedCategory === group.shortName ||
                selectedCategory.toLowerCase() === group.id) &&
              selectedSubcategories.length === 0;

            // Count how many subcategories in this group are currently selected
            const selectedSubsInGroup = group.subcategories.filter((sub) =>
              selectedSubcategories.includes(sub.name)
            );
            const hasSubSelected = selectedSubsInGroup.length > 0;

            // Only this group is expanded if activeExpandedGroup equals group.id
            const isExpanded = activeExpandedGroup === group.id;
            const groupCount = getParentCount(group);

            return (
              <div 
                key={group.id} 
                className={`filter-tree-group ${isGroupSelected || hasSubSelected ? 'group-active' : ''} ${isExpanded ? 'dropdown-open' : ''}`}
              >
                {/* Parent Category Header Button */}
                <div 
                  className={`filter-category-item filter-parent-item ${isGroupSelected ? 'active' : ''} ${hasSubSelected ? 'parent-has-active-child' : ''}`}
                  onClick={() => toggleGroup(group.id)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="filter-cat-name-row">
                    <span 
                      className="filter-custom-radio"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCategory(group.name);
                        setActiveExpandedGroup(group.id);
                      }}
                      title={`Filter by all ${group.name}`}
                    >
                      {isGroupSelected && <span className="filter-radio-dot" />}
                      {!isGroupSelected && hasSubSelected && <span className="filter-radio-child-indicator" />}
                    </span>
                    <span className="filter-cat-label filter-parent-label">{group.name}</span>
                    {hasSubSelected && (
                      <span className="filter-selected-sub-badge">
                        {selectedSubsInGroup.length}
                      </span>
                    )}
                  </div>

                  <div className="filter-parent-actions">
                    <span className="filter-cat-count" title={`${groupCount} pieces in ${group.name}`}>
                      {groupCount}
                    </span>
                    <span
                      className={`filter-toggle-expand-icon ${isExpanded ? 'expanded' : ''}`}
                      aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${group.name}`}
                    >
                      {isExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    </span>
                  </div>
                </div>

                {/* Subcategories List - Multi-select Checkboxes */}
                {isExpanded && (
                  <div className="filter-subcategories-list">
                    {group.subcategories.map((sub) => {
                      const isSubChecked = selectedSubcategories.includes(sub.name);
                      const subCount = getSubCount(sub);

                      return (
                        <button
                          key={sub.name}
                          type="button"
                          className={`filter-subcategory-item ${isSubChecked ? 'active' : ''}`}
                          onClick={() => onToggleSubcategory(sub.name)}
                          aria-pressed={isSubChecked}
                        >
                          <div className="filter-sub-name-row">
                            {/* Luxury Checkbox for Multi-select */}
                            <span className={`filter-custom-checkbox ${isSubChecked ? 'checked' : ''}`}>
                              {isSubChecked && <Check size={11} strokeWidth={3} className="check-svg" />}
                            </span>
                            <span className="filter-sub-label">{sub.name}</span>
                          </div>
                          <span className="filter-sub-count" title={`${subCount} pieces in ${sub.name}`}>
                            {subCount}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Price Range Section with Writable From - To Inputs */}
      <div className="filter-sidebar-section">
        <div className="filter-price-header-row">
          <h4 className="filter-section-title">Price Range</h4>
          <span className="filter-price-readout">
            BDT {minPrice} – {maxPrice !== null && maxPrice !== undefined ? `BDT ${maxPrice}` : 'Any'}
          </span>
        </div>

        {/* Max Price Slider */}
        <div className="filter-slider-container">
          <input
            type="range"
            min="0"
            max="300"
            step="5"
            value={maxPrice !== null && maxPrice !== undefined ? Math.min(300, maxPrice) : 300}
            onChange={(e) => onPriceChange(minPrice, Number(e.target.value))}
            className="filter-range-input"
            aria-label="Maximum price filter"
          />
          <div className="filter-slider-ticks">
            <span>BDT 0</span>
            <span>BDT 150</span>
            <span>BDT 300+</span>
          </div>
        </div>

        {/* Writable From - To Price Inputs */}
        <div className="filter-price-inputs-row">
          <div className="filter-price-field">
            <span className="filter-price-field-label">From</span>
            <div className="filter-price-box">
              <span className="filter-currency-mark">BDT</span>
              <input
                type="number"
                min="0"
                max={maxPrice ?? undefined}
                value={minInput}
                placeholder="0"
                onChange={handleMinInputChange}
                className="filter-price-num-input"
                aria-label="Minimum price filter"
              />
            </div>
          </div>

          <span className="filter-price-separator">—</span>

          <div className="filter-price-field">
            <span className="filter-price-field-label">To</span>
            <div className="filter-price-box">
              <span className="filter-currency-mark">BDT</span>
              <input
                type="number"
                min={minPrice}
                max="100000"
                value={maxInput}
                placeholder="Any"
                onChange={handleMaxInputChange}
                className="filter-price-num-input"
                aria-label="Maximum price filter"
              />
            </div>
          </div>
        </div>
      </div>

      {onCloseMobile && (
        <div className="filter-mobile-apply-bar">
          <button
            type="button"
            className="filter-mobile-apply-btn"
            onClick={onCloseMobile}
          >
            View {typeof totalMatches === 'number' ? `${totalMatches} ${totalMatches === 1 ? 'Piece' : 'Pieces'}` : 'Results'}
          </button>
        </div>
      )}
    </aside>
  );
}
