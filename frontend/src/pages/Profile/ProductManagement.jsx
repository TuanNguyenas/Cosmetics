import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/Layout/AdminSidebar';
import AdminNavbar from '../../components/Layout/AdminNavbar';
import '../../components/Layout/AdminLayout.css';
import { filterProducts } from '../../api/productService';

const STAT_CARDS = [
  { title: 'Total Products', key: 'total', color: '#ff6b9d' },
  { title: 'In Stock', key: 'inStock', color: '#34d399' },
  { title: 'Low Stock', key: 'lowStock', color: '#a78bfa' },
  { title: 'Out of Stock', key: 'outOfStock', color: '#ef4444' },
];

const STATUS_META = {
  inStock: { label: 'In stock', className: 'al-badge in-stock' },
  lowStock: { label: 'Low stock', className: 'al-badge low-stock' },
  outOfStock: { label: 'Out of stock', className: 'al-badge out-of-stock' },
};

const ActionButton = ({ label, variant = 'ghost', onClick }) => (
  <button className={`al-btn al-btn-${variant}`} onClick={onClick}>{label}</button>
);

const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

const ProductManagement = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 0,
    size: 10,
  });

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await filterProducts({}, page, pagination.size);
        if (!active) return;
        
        const productsList = data.items || [];
        setProducts(productsList);
        setPagination({
          total: data.total || 0,
          page: data.page || 0,
          size: data.size || pagination.size,
        });
      } catch (err) {
        if (!active) return;
        setError(err?.response?.data?.message || 'Không thể tải danh sách sản phẩm');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      active = false;
    };
  }, [page]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (!search) return true;
      const keyword = search.toLowerCase();
      return (
        (product.name || '').toLowerCase().includes(keyword) ||
        (product.brand || '').toLowerCase().includes(keyword) ||
        (product.description || '').toLowerCase().includes(keyword)
      );
    });
  }, [products, search]);

  // Tính toán stats từ tất cả products (không filter search)
  const statValues = useMemo(() => {
    const total = pagination.total;
    const inStock = products.filter((p) => {
      const stock = p.remainingQuantity || 0;
      return stock > 10;
    }).length;
    const lowStock = products.filter((p) => {
      const stock = p.remainingQuantity || 0;
      return stock > 0 && stock <= 10;
    }).length;
    const outOfStock = products.filter((p) => {
      const stock = p.remainingQuantity || 0;
      return stock === 0;
    }).length;

    return { total, inStock, lowStock, outOfStock };
  }, [products, pagination.total]);

  const getProductStatus = (product) => {
    const stock = product.remainingQuantity || 0;
    if (stock === 0) return 'outOfStock';
    if (stock <= 10) return 'lowStock';
    return 'inStock';
  };

  const handlePageChange = (directionOrPage) => {
    const totalPages = Math.ceil(pagination.total / pagination.size);
    if (typeof directionOrPage === 'number') {
      setPage(directionOrPage);
    } else if (directionOrPage === 'next' && page < totalPages - 1) {
      setPage((prev) => prev + 1);
    } else if (directionOrPage === 'prev' && page > 0) {
      setPage((prev) => prev - 1);
    }
  };

  const handleAddProduct = () => {
    navigate('/admin/products/add');
  };

  const handleEditProduct = (productId) => {
    navigate(`/admin/products/edit/${productId}`);
  };

  const totalPages = Math.ceil(pagination.total / pagination.size);
  const startItem = page * pagination.size + 1;
  const endItem = Math.min((page + 1) * pagination.size, pagination.total);

  return (
    <div className="al-shell">
      <AdminSidebar />
      <div className="al-main">
        <AdminNavbar />
        <div className="al-content">
          <div className="al-grid-wrap">
            <div className="al-grid" style={{ marginBottom: 16 }}>
              {STAT_CARDS.map((card) => (
                <div key={card.key} style={{ gridColumn: 'span 3' }}>
                  <div className="al-card al-stat">
                    <div>
                      <div className="al-title" style={{ fontWeight: 600 }}>{card.title}</div>
                      <div className="al-num" style={{ color: card.color }}>{statValues[card.key]}</div>
                    </div>
                    <div className="al-icon-badge" style={{ background: card.color }}>📦</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="al-card al-order-panel">
              <div className="al-orders-header">
                <div>
                  <div className="al-title" style={{ fontWeight: 700 }}>Products overview</div>
                  <div className="al-subtext">
                    Showing {startItem} to {endItem} of {pagination.total} products
                  </div>
                </div>
                <div className="al-orders-actions">
                  <div className="al-search al-search-sm">
                    <span role="img" aria-label="search">🔍</span>
                    <input
                      className="al-search-input"
                      placeholder="Search product here..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                  <ActionButton 
                    label="+ Add product" 
                    variant="primary" 
                    onClick={handleAddProduct}
                  />
                </div>
              </div>

              <div className="al-table-wrapper">
                <table className="al-table">
                  <thead>
                    <tr>
                      <th>Product name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Sold</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading && (
                      <tr>
                        <td colSpan={7}>Đang tải...</td>
                      </tr>
                    )}
                    {!loading && error && (
                      <tr>
                        <td colSpan={7} style={{ color: '#dc2626' }}>{error}</td>
                      </tr>
                    )}
                    {!loading && !error && filteredProducts.length === 0 && (
                      <tr>
                        <td colSpan={7}>Không có sản phẩm nào</td>
                      </tr>
                    )}
                    {!loading && !error && filteredProducts.map((product) => {
                      const status = getProductStatus(product);
                      const stock = product.remainingQuantity || 0;
                      const totalQuantity = product.totalQuantity || 0;
                      const sold = totalQuantity - stock;
                      const productId = product.productId || product.id;
                      const thumbnail = product.thumbnail || (product.images && product.images[0]?.url) || '/api/placeholder/50/50';
                      
                      return (
                        <tr key={productId}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <img 
                                src={thumbnail} 
                                alt={product.name || 'Product'} 
                                style={{ 
                                  width: '50px', 
                                  height: '50px', 
                                  objectFit: 'cover', 
                                  borderRadius: '8px',
                                  border: '1px solid #f3cbd7'
                                }}
                                onError={(e) => {
                                  e.target.src = '/api/placeholder/50/50';
                                }}
                              />
                              <div>
                                <div className="al-order-id">{product.name || 'N/A'}</div>
                                <div className="al-subtext">{product.brand || ''}</div>
                              </div>
                            </div>
                          </td>
                          <td>{product.brand || 'N/A'}</td>
                          <td className="al-order-amount">
                            {product.price ? currencyFormatter.format(product.price) : 'N/A'}
                          </td>
                          <td>{stock}</td>
                          <td>{sold >= 0 ? sold : 0}</td>
                          <td>
                            <span className={STATUS_META[status]?.className || 'al-badge'}>
                              {STATUS_META[status]?.label || status}
                            </span>
                          </td>
                          <td>
                            <div className="al-table-actions">
                              <button
                                className="al-icon-btn"
                                onClick={() => handleEditProduct(productId)}
                                title="Edit"
                                style={{ fontSize: '18px', padding: '4px 8px' }}
                              >
                                ✏️
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="al-table-footer">
                <span>
                  Showing {startItem} to {endItem} of {pagination.total} products
                </span>
                <div className="al-pagination">
                  <button
                    className="al-pill"
                    disabled={page === 0}
                    onClick={() => handlePageChange('prev')}
                  >
                    Previous
                  </button>
                  {Array.from({ length: Math.min(totalPages, 3) }, (_, i) => {
                    const pageNum = page + i;
                    if (pageNum >= totalPages) return null;
                    return (
                      <button
                        key={pageNum}
                        className={`al-pill ${page === pageNum ? 'active' : ''}`}
                        onClick={() => handlePageChange(pageNum)}
                      >
                        {pageNum + 1}
                      </button>
                    );
                  })}
                  <button
                    className="al-pill"
                    disabled={page >= totalPages - 1}
                    onClick={() => handlePageChange('next')}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductManagement;

