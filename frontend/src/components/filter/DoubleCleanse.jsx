import React from 'react';
import './DoubleCleanse.css';

const DoubleCleanse = ({ 
  categories = [],
  selectedCategory = null,
  onCategorySelect
}) => {
  return (
    <div className="double-cleanse-container">
      {/* Main Category */}
      <div className="main-category">
        <h2>Double-Cleanse</h2>
      </div>

      {/* Sub Categories */}
      <div className="sub-categories">
        {categories.map((category, index) => (
          <div
            key={index}
            className={`sub-category ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => onCategorySelect && onCategorySelect(category)}
          >
            {category}
          </div>
        ))}
      </div>
    </div>
  );
};

export default DoubleCleanse;
