// src/hooks/useProductWithDiscount.js
import { useState, useEffect } from 'react';
import { getAdvertisementsByStatus } from '../api/advertisementService.js';

/**
 * Custom Hook để fetch khuyến mãi từ Advertisement API
 * ⚡ CHỈ 1 API CALL cho tất cả sản phẩm!
 * 
 * @param {Array} products - Danh sách sản phẩm cần tính discount
 * @returns {Object} { productsWithDiscount, isLoading, error }
 */
export const useProductWithDiscount = (products) => {
  const [productsWithDiscount, setProductsWithDiscount] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!products || products.length === 0) {
      setProductsWithDiscount([]);
      return;
    }

    const fetchDiscounts = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // ⚡ Gọi API Advertisement - CHỈ 1 LẦN!
        const activeAds = await getAdvertisementsByStatus("active");
        // ✅ LOG 1: Xem API trả về gì
    console.log('📢 Active Ads from API:', activeAds);
    console.log('📢 Number of ads:', activeAds?.length);
        if (!activeAds || activeAds.length === 0) {
          // Không có khuyến mãi → trả về products gốc
          setProductsWithDiscount(products);
          setIsLoading(false);
          return;
        }

        // Tạo Map để tra cứu nhanh theo productId
        const discountMap = new Map();
        activeAds.forEach(ad => {
            console.log('🔗 Processing ad:', {
        id: ad.id,
        productId: ad.productId,
        discountValue: ad.discountValue,
        discountType: ad.discountType,
        status: ad.status
      });
          if (ad.productId) {
            discountMap.set(ad.productId, {
              discountValue: ad.discountValue,
              discountType: ad.discountType
            });
          }
        });
        console.log('🗺️ Discount Map entries:', Array.from(discountMap.entries()));
        // Tính giá cho từng sản phẩm
        const productsWithDetails = products.map(product => {
          const productId = product.productId || product.id;
          const discount = discountMap.get(productId);
            console.log(`💰 Product ${productId} (${product.name}):`, {
        productId,
        hasDiscount: !!discount,
        discount,
        price: product.price
      }); // ✅ LOG 4: Xem từng product
          if (!discount || !discount.discountValue) {
            // Không có khuyến mãi cho sản phẩm này
            return {
              ...product,
              discountedPrice: null,
              discountPercentage: null
            };
          }

          // Tính giá sau giảm
          let discountedPrice = product.price;
          let discountPercentage = 0;

          if (discount.discountType === 'PERCENTAGE') {
            // Giảm theo %
            discountPercentage = Math.round(discount.discountValue);
            discountedPrice = product.price * (1 - discount.discountValue / 100);
          } else if (discount.discountType === 'FIXED_AMOUNT') {
            // Giảm số tiền cố định
            discountedPrice = product.price - discount.discountValue;
            discountedPrice = Math.max(0, discountedPrice); // Không âm
            
            // Tính % từ số tiền giảm
            if (product.price > 0) {
              discountPercentage = Math.round((discount.discountValue / product.price) * 100);
            }
          }

          return {
            ...product,
            discountedPrice: Math.round(discountedPrice), // Làm tròn
            discountPercentage: discountPercentage
          };
        });

        setProductsWithDiscount(productsWithDetails);
      } catch (err) {
        console.error('Error fetching discounts:', err);
        setError(err);
        // Fallback: trả về products gốc nếu lỗi
        setProductsWithDiscount(products);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDiscounts();
  }, [products]);

  return {
    productsWithDiscount,
    isLoading,
    error
  };
};