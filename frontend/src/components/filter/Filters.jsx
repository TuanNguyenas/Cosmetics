import React, { useState } from 'react';
import './Filters.css';

const Filters = ({ 
  filters, 
  onFilterChange, 
  onApplyFilters,
  availableBrands = []
}) => {
  const [expandedSections, setExpandedSections] = useState({
    brand: true,
    skinType: true,
    priceRange: true,
    productType: false,
    ingredientType: false
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleFilterChange = (filterType, value) => {
    if (onFilterChange) {
      onFilterChange(filterType, value);
    }
  };

  const handleApplyFilters = () => {
    if (onApplyFilters) {
      onApplyFilters();
    }
  };

  const renderCheckboxFilter = (filterType, options, selectedValues = []) => (
    <div className="filter-section">
      <div 
        className="filter-section-header"
        onClick={() => toggleSection(filterType)}
      >
        <h3>{filterType.replace(/([A-Z])/g, ' $1').toUpperCase()}</h3>
        <span className="chevron">
          {expandedSections[filterType] ? '⌄' : '›'}
        </span>
      </div>
      
      {expandedSections[filterType] && (
        <div className="filter-options">
          {options.map((option, index) => (
            <label key={index} className="filter-option">
              <input
                type="checkbox"
                checked={selectedValues.includes(option)}
                onChange={(e) => {
                  const newValues = e.target.checked
                    ? [...selectedValues, option]
                    : selectedValues.filter(v => v !== option);
                  handleFilterChange(filterType, newValues);
                }}
              />
              <span className="checkmark"></span>
              <span className="option-label">{option}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="filters-container">
      {/* Filters Header */}
      <div className="filters-header">
        <h3>FILTERS</h3>
      </div>
      
      {/* Filter Sections */}
      <div className="filters-content">
        {renderCheckboxFilter('brand', availableBrands, filters?.brand || [])}

        {renderCheckboxFilter('skinType', [
          'All',
          'Combination/Oily', 
          'Dry',
          'Normal',
          'Sensitive'
        ], filters?.skinType || [])}

        {renderCheckboxFilter('priceRange', [
          'Dưới 100.000 VNĐ',
          '100.000 - 200.000 VNĐ',
          '200.000 - 300.000 VNĐ',
          '300.000 - 400.000 VNĐ'
        ], filters?.priceRange || [])}

        {renderCheckboxFilter('productType', [
          'Cleansing Balms',
          'Oil Cleansers',
          'Water Cleansers',
          'Foam Cleansers'
        ], filters?.productType || [])}

        {renderCheckboxFilter('ingredientType', [
          'Natural',
          'Organic',
          'Vegan',
          'Cruelty-free'
        ], filters?.ingredientType || [])}
      </div>

      {/* Apply Button */}
      {/* <button className="apply-button" onClick={handleApplyFilters}>
        Apply
      </button> */}
    </div>
  );
};

export default Filters;
