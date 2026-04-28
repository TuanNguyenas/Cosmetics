import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from "react-router-dom";
import { searchProducts } from "../../api/productService";
import { useNavigate } from 'react-router-dom';
// import DoubleCleanse from '../../components/filter/DoubleCleanse';
import Filters from '../../components/filter/Filters';
import Product from '../../components/Card/Product';
import { filterProducts } from '../../api/productService';
import SearchBar from '../../components/SearchBar/SearchBar';
import HeaderDes from '../../components/Header/HeaderDes';
import Footer from '../../components/Footer/Footer';
import './Catalog.css';
import img1 from "../../assets/images/img1.png";
import img2 from "../../assets/images/img2.png";
import img3 from "../../assets/images/img3.png";
import img4 from "../../assets/images/img4.png";
import img5 from "../../assets/images/img5.png";
import img6 from "../../assets/images/img6.png";
import img7 from "../../assets/images/img7.png";
import img8 from "../../assets/images/img8.png";
import { useCart } from '../../context/CartContext.tsx';

const defaultImages = [img1, img2, img3, img4, img5, img6, img7, img8];


const Catalog = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('Cleansing Balms');
  const [filters, setFilters] = useState({
    brand: [],
    skinType: [],
    priceRange: [],
    productType: [],
    ingredientType: []
  });
  const [pagination, setPagination] = useState({
    currentPage: 0,
    pageSize: 12,
    total: 0,
    totalPages: 0
  });
  const [sortBy, setSortBy] = useState('relevance');
   const [showHeader, setShowHeader] = useState(true);
    const [isHovering, setIsHovering] = useState(false);
  const { addProductToCart, isLoading } = useCart();
  
    // Animate Header visibility based on scroll position
    useEffect(() => {
      const handleScroll = () => {
        if (isHovering) return;
        if (window.scrollY > 0) {
          setShowHeader(false);
        } else {
          setShowHeader(true);
        }
      };
      window.addEventListener("scroll", handleScroll, { passive: true });
      return () => window.removeEventListener("scroll", handleScroll);
    }, [isHovering]);
  
    const handleMouseEnter = () => {
      setIsHovering(true);
      setShowHeader(true);
    };
    const handleMouseLeave = () => {
      setIsHovering(false);
    };


  // Categories data
  const categories = [
    'Cleansing Balms',
    'Oil Cleansers', 
    'Water Cleansers'
  ];

  // Available brands
  const availableBrands = [
    'Innisfree',
    'Maybelline',
    'The Ordinary',
    'Cerave',
    'Neutrogena',
    'Olay',
    'L\'Oreal',
    'Nivea'
  ];

  // Mock data for testing
  const mockProducts = [
    {
      id: 1,
      name: "Sữa rửa mặt trà xanh",
      description: "Sữa rửa mặt dịu nhẹ chiết xuất từ trà xanh giúp làm sạch và kiềm dầu.",
      brand: "Innisfree",
      price: 180000.00,
      thumbnail: "https://res.cloudinary.com/de79an3sg/image/upload/v1760242430/z1paqesy0so1wu4hykh1.png",
      images: [
        {
          imageId: 1,
          url: "https://res.cloudinary.com/de79an3sg/image/upload/v1760249373/pgpx0apgjuigcta39q4m.jpg"
        }
      ]
    },
    {
      id: 2,
      name: "Son môi Rouge Velvet Ink",
      description: "Son lì lâu trôi với màu sắc tươi tắn, phù hợp trang điểm hàng ngày.",
      brand: "Maybelline",
      price: 199000.00,
      thumbnail: "https://res.cloudinary.com/de79an3sg/image/upload/v1760242430/z1paqesy0so1wu4hykh1.png",
      images: [
        {
          imageId: 1,
          url: "https://res.cloudinary.com/de79an3sg/image/upload/v1760249373/pgpx0apgjuigcta39q4m.jpg"
        }
      ]
    }
  ];
    // Fetch products based on search query from URL
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const query = params.get("query") || "";

    if (query === "") {
      // 🔁 Nếu query trống => gọi lại tất cả sản phẩm
      const filterParams = buildFilterParams();
      fetchProductsWithFilters(filterParams, 0);
    } else {
      // 🔍 Nếu có query => gọi API tìm kiếm
      searchProducts(query).then(setProducts);
    }
  }, [location.search]);

  // Fetch products with filters
  // Fetch products with filters
const fetchProductsWithFilters = async (filterParams, page = 0) => {
  try {
    console.log("🚀 fetchProductsWithFilters được gọi với params:", filterParams);
    setLoading(true);

    const response = await filterProducts(filterParams, page, pagination.pageSize);

    console.log('API Response:', response);

    const productsList = response.items || [];
    console.log('Products list:', productsList);

    // Map sản phẩm, đảm bảo id và ảnh
    const productsWithId = productsList.map((product, index) => {
      // Lấy productId từ API (ưu tiên productId, sau đó id)
      const productId = product.productId || product.id;
      
      // Lấy thumbnail hợp lệ
      const thumbnail = product.thumbnail
        ? product.thumbnail
        : (product.images && product.images[0]?.url)
          ? product.images[0].url
          : defaultImages[Math.floor(Math.random() * defaultImages.length)];

      // Lấy images hợp lệ
      const images = product.images && product.images.length > 0
        ? product.images.map(img => ({ url: img.url || thumbnail }))
        : [{ url: thumbnail }];

      return {
        ...product,
        id: productId || index + 1, // Sử dụng productId từ API
        productId: productId || product.id || index + 1, // Đảm bảo có productId
        thumbnail,
        images,
      };
    });

    setProducts(productsWithId);

    const totalPages = response.total ? Math.ceil(response.total / pagination.pageSize) : 0;
    setPagination(prev => ({
      ...prev,
      currentPage: response.page || 0,
      total: response.total || 0,
      totalPages: totalPages
    }));

    setError(null);
    console.log('Products with ID and images set:', productsWithId);

  } catch (err) {
    console.error('Lỗi khi tải sản phẩm:', err);
    console.log('Using mock data for testing...');

    // Fallback sử dụng mock data
    setProducts(mockProducts);
    setPagination(prev => ({
      ...prev,
      currentPage: 0,
      total: mockProducts.length
    }));
    setError(null);
  } finally {
    setLoading(false);
  }
};


  // Build filter parameters for API
  const buildFilterParams = () => {
    const params = {};

    // Add brand filter
    if (filters.brand.length > 0) {
      params.brand = filters.brand;
    }

    // Add price range filter - convert VNĐ ranges to minPrice and maxPrice
    if (filters.priceRange.length > 0) {
      let minPrice = null;
      let maxPrice = null;
      const ranges = [];

      // Parse each selected range
      filters.priceRange.forEach(range => {
        switch (range) {
          case 'Dưới 100.000 VNĐ':
            ranges.push({ minPrice: null, maxPrice: 100000 });
            break;
          case '100.000 - 200.000 VNĐ':
            ranges.push({ minPrice: 100000, maxPrice: 200000 });
            break;
          case '200.000 - 300.000 VNĐ':
            ranges.push({ minPrice: 200000, maxPrice: 300000 });
            break;
          case '300.000 - 400.000 VNĐ':
            ranges.push({ minPrice: 300000, maxPrice: 400000 });
            break;
        }
      });

      // Calculate overall minPrice and maxPrice from all selected ranges
      // minPrice = smallest minPrice from all ranges (ignore null)
      // maxPrice = largest maxPrice from all ranges
      ranges.forEach(range => {
        if (range.minPrice !== null) {
          minPrice = minPrice !== null ? Math.min(minPrice, range.minPrice) : range.minPrice;
        }
        if (range.maxPrice !== null) {
          maxPrice = maxPrice !== null ? Math.max(maxPrice, range.maxPrice) : range.maxPrice;
        }
      });

      // Chỉ thêm minPrice nếu có giá trị (không phải null)
      if (minPrice !== null) params.minPrice = minPrice;
      if (maxPrice !== null) params.maxPrice = maxPrice;
    }

    // Add other filters if needed
    if (filters.skinType.length > 0 && !filters.skinType.includes('All')) {
      params.skinType = filters.skinType;
    }

    if (filters.productType.length > 0) {
      params.productType = filters.productType;
    }

    if (filters.ingredientType.length > 0) {
      params.ingredientType = filters.ingredientType;
    }

    return params;
  };

  // Track previous filter values to detect changes
  const prevFiltersRef = useRef({ selectedCategory, filters, sortBy });

  // Fetch products when page or filters change
  useEffect(() => {
    const filtersChanged = 
      prevFiltersRef.current.selectedCategory !== selectedCategory ||
      JSON.stringify(prevFiltersRef.current.filters) !== JSON.stringify(filters) ||
      prevFiltersRef.current.sortBy !== sortBy;

    // Reset to page 0 if filters changed
    if (filtersChanged) {
      setPagination(prev => ({ ...prev, currentPage: 0 }));
      prevFiltersRef.current = { selectedCategory, filters, sortBy };
      const filterParams = buildFilterParams();
      fetchProductsWithFilters(filterParams, 0);
    } else {
      // Only page changed, fetch with current page
      const filterParams = buildFilterParams();
      fetchProductsWithFilters(filterParams, pagination.currentPage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.currentPage, selectedCategory, filters, sortBy]);
  


  // Handlers

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const handleApplyFilters = () => {
    // Reset to first page when applying filters
    setPagination(prev => ({ ...prev, currentPage: 0 }));
    const filterParams = buildFilterParams();
    fetchProductsWithFilters(filterParams, 0);
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
  };

  const handleAddToCart = async (product) => {
    try {
      const productId = product?.productId || product?.id;
      if (!productId) {
        console.error('Product ID không tồn tại:', product);
        return;
      }
      await addProductToCart(productId, 1);
    } catch (error) {
      console.error('❌ Failed to add product to cart:', error);
    }
  };

  const handleViewDetail = (product) => {
    // Lấy productId từ product (ưu tiên productId, sau đó id)
    const productId = product?.productId || product?.id;
    if (productId) {
      navigate(`/product/detail/${productId}`);
    } else {
      console.error('Product ID không tồn tại:', product);
    }
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < pagination.totalPages) {
      setPagination(prev => ({ ...prev, currentPage: newPage }));
      // Scroll to top when page changes
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const totalPages = pagination.totalPages;
    const currentPage = pagination.currentPage;
    const pages = [];

    if (totalPages <= 7) {
      // Show all pages if 7 or fewer
      for (let i = 0; i < totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show first page, current page area, and last page
      if (currentPage < 3) {
        // Near the beginning
        for (let i = 0; i < 5; i++) {
          pages.push(i);
        }
        pages.push('ellipsis');
        pages.push(totalPages - 1);
      } else if (currentPage > totalPages - 4) {
        // Near the end
        pages.push(0);
        pages.push('ellipsis');
        for (let i = totalPages - 5; i < totalPages; i++) {
          pages.push(i);
        }
      } else {
        // In the middle
        pages.push(0);
        pages.push('ellipsis');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('ellipsis');
        pages.push(totalPages - 1);
      }
    }

    return pages;
  };

  if (loading) {
    return (
      <div className="catalog-loading">
        <div className="loading-spinner"></div>
        <p>Đang tải sản phẩm...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="catalog-error">
        <h2>Lỗi</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="catalog-page">
      {/* Header */}
      <div className="catalog-header">
        {/* <div className="breadcrumb">
          <span className="main-category">Double-Cleanse</span>
          <span className="separator">›</span>
          <span className="sub-category">{selectedCategory}</span>
        </div> */}
        
        <div className="catalog-controls">
          {/* <div className="sort-controls">
            <select value={sortBy} onChange={handleSortChange} className="sort-select">
              <option value="relevance">Relevance</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name</option>
            </select>
          </div> */}
          
          {/* <div className="search-controls">
                <SearchBar
                  onSearchResults={(results) => setProducts(results)}
                  onReset={() => {
                  const filterParams = buildFilterParams();
                fetchProductsWithFilters(filterParams, 0);
              }}/>
            </div> */}

        </div>
        <div
              className={`fixed top-0 left-0 w-full z-50 transition-transform duration-300 ${
                showHeader
                  ? "translate-y-0 pointer-events-auto"
                  : "-translate-y-full pointer-events-none"
              }`}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              {/* {localStorage.getItem("token") ? <HeaderAuth /> : <Header />} */}
              {/* {localStorage.getItem("token") ? <HeaderAuth /> : <HeaderDes />} */}
              {<HeaderDes />}
            </div>
      </div>
      
      {/* Main Content */}
      
      <div className="catalog-content">
        
        {/* Filter Sidebar */}
        <div className="filter-sidebar">
          {/* <DoubleCleanse
            categories={categories}
            selectedCategory={selectedCategory}
            onCategorySelect={handleCategorySelect}
          /> */}
          
          <Filters
            filters={filters}
            onFilterChange={handleFilterChange}
            onApplyFilters={handleApplyFilters}
            availableBrands={availableBrands}
          />
        </div>

        {/* Product Grid */}
        <div className="product-grid-container">
          {/* Filter */}
        <div className="catalog-filterPrice">
          <div className="catalog-controls">
          
           <div className="search-controls">
                <SearchBar
                  onSearchResults={(results) => setProducts(results)}
                  onReset={() => {
                  const filterParams = buildFilterParams();
                fetchProductsWithFilters(filterParams, 0);
              }}/>
            </div>

        </div>
      </div>
          {/* Product List */}
          <div className="product-grid">
            {products.map((product) => (
              <Product
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
                isAdding={isLoading}
                onViewDetail={() => handleViewDetail(product)}
              />
            ))}
          </div>
          
          {products.length === 0 && !loading && (
            <div className="no-products">
              <h3>Không tìm thấy sản phẩm nào</h3>
              <p>Thử điều chỉnh bộ lọc để xem thêm sản phẩm</p>
            </div>
          )}
          
          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="catalog-pagination">
              <div className="pagination-label"></div>
              <div className="pagination-numbers">
                {getPageNumbers().map((page, index) => {
                  if (page === 'ellipsis') {
                    return (
                      <span key={`ellipsis-${index}`} className="pagination-ellipsis">
                        ...
                      </span>
                    );
                  }
                  return (
                    <button
                      key={page}
                      className={`pagination-number ${pagination.currentPage === page ? 'active' : ''}`}
                      onClick={() => handlePageChange(page)}
                    >
                      {page + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          
          {/* Pagination Info */}
          {pagination.total > 0 && (
            <div className="pagination-info">
              <p>
                Hiển thị {products.length} trong tổng số {pagination.total} sản phẩm
              </p>
            </div>
          )}
        </div>

        
      </div>
    {/* Footer */}
    <Footer />
    </div>
  );
};

export default Catalog;
