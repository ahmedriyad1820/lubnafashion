import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, Check, X, Loader2 } from 'lucide-react';

export default function SearchableDropdown({
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Select option',
  disabled = false,
  error = null,
  required = false,
  isLoading = false,
  id
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Autofocus search input when dropdown opens
  useEffect(() => {
    if (isOpen) {
      setSearchTerm('');
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Normalize options to { label, value }
  const normalizedOptions = options.map((opt) => {
    if (typeof opt === 'string') {
      return { label: opt, value: opt };
    }
    return {
      label: opt.label || opt.name || opt.value || '',
      value: opt.value || opt.name || opt.label || ''
    };
  });

  // Filter options based on search term
  const filteredOptions = normalizedOptions.filter((opt) => {
    const search = searchTerm.toLowerCase().trim();
    if (!search) return true;
    return opt.label.toLowerCase().includes(search);
  });

  const selectedOption = normalizedOptions.find((opt) => opt.value === value);

  const handleSelect = (optValue) => {
    onChange(optValue);
    setIsOpen(false);
  };

  return (
    <div className={`searchable-dropdown-field ${isOpen ? 'is-open' : ''} ${error ? 'has-error' : ''}`} ref={dropdownRef}>
      {label && (
        <label htmlFor={id} className="searchable-dropdown-label">
          {label} {required && <span className="req">*</span>}
        </label>
      )}

      <div className={`searchable-dropdown-container ${isOpen ? 'container-open' : ''}`}>
        <button
          id={id}
          type="button"
          className={`searchable-dropdown-trigger ${isOpen ? 'active' : ''} ${disabled ? 'disabled' : ''} ${error ? 'input-error' : ''}`}
          onClick={() => !disabled && setIsOpen((prev) => !prev)}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <span className={`trigger-text ${!selectedOption ? 'placeholder-text' : ''}`}>
            {selectedOption ? (
              <span className="selected-val-wrap">
                <span className="val-main">{selectedOption.label}</span>
              </span>
            ) : (
              placeholder
            )}
          </span>

          <div className="trigger-icon-wrap">
            {isLoading ? (
              <Loader2 size={15} className="dropdown-spinner" />
            ) : (
              <ChevronDown size={15} className={`trigger-chevron ${isOpen ? 'rotate' : ''}`} />
            )}
          </div>
        </button>

        {isOpen && !disabled && (
          <div className="searchable-dropdown-popover" role="listbox">
            {/* Search Box inside dropdown */}
            <div className="dropdown-search-box">
              <Search size={15} className="dropdown-search-icon" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder={`Search ${label || 'option'}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="dropdown-search-input"
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setIsOpen(false);
                  if (e.key === 'Enter' && filteredOptions.length > 0) {
                    e.preventDefault();
                    handleSelect(filteredOptions[0].value);
                  }
                }}
              />
              {searchTerm && (
                <button
                  type="button"
                  className="clear-search-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSearchTerm('');
                    searchInputRef.current?.focus();
                  }}
                  title="Clear search"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {/* List of Filtered Options */}
            <div className="dropdown-options-list">
              {filteredOptions.length === 0 ? (
                <div className="dropdown-no-results">
                  No matching {label ? label.toLowerCase() : 'options'} found
                </div>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = opt.value === value;
                  return (
                    <div
                      key={opt.value}
                      className={`dropdown-option-item ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleSelect(opt.value)}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <div className="option-label-wrap">
                        <span className="option-main-label">{opt.label}</span>
                      </div>
                      {isSelected && <Check size={14} className="option-check-icon" />}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
