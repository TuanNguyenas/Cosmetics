import React, { useState } from 'react';
import { searchProducts } from '../../api/productService';
import './SearchBar.css';

const SearchBar = ({ onSearchResults, onReset }) => {
  const [query, setQuery] = useState('');

  const handleSearch = async (searchQuery) => {
    try {
      if (!searchQuery) {
        onReset(); // query rỗng → reset danh sách
        return;
      }
      const data = await searchProducts(searchQuery);
      const results = Array.isArray(data) ? data : data?.data || [];
      onSearchResults(results);
    } catch (error) {
      console.error('Lỗi khi tìm kiếm sản phẩm:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanedQuery = query.trim().replace(/\s+/g, ' ');
    setQuery(cleanedQuery);
    await handleSearch(cleanedQuery);
  };

  const handleChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    if (value.trim() === '') {
      onReset(); // reset khi xóa hết query
    }
  };

  return (
    <div className="search-bar">
      <form onSubmit={handleSubmit} className="search-form">
        <input
          type="text"
          placeholder="Tìm kiếm sản phẩm..."
          value={query}
          onChange={handleChange}
          className="search-input"
        />
        <button type="submit" className="search-btn">
          <svg
            className="search-icon"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
            />
          </svg>
        </button>
      </form>
    </div>
  );
};

export default SearchBar;
