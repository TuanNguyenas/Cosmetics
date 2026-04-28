import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/axios";
import bgColor from "../../assets/images/bg.jpg";
import backGround from "../../assets/images/bg_cata.png";
import { 
  getAdvertisementsByStatus, 
  incrementViews, 
  incrementClicks 
} from "../../api/advertisementService";

const Banner = () => {
  const navigate = useNavigate();
  const [advertisements, setAdvertisements] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [viewTracked, setViewTracked] = useState(false);

  /** Fetch active advertisements */
  useEffect(() => {
    const fetchAds = async () => {
      try {
        const ads = await getAdvertisementsByStatus("active");
        if (!ads || ads.length === 0) {
          setAdvertisements([]);
          return;
        }

        const mergedAds = await Promise.all(
          ads.map(async (ad) => {
            try {
              const res = await api.get(`/products/${ad.productId}`);
              const productImg = res.data.imageUrl || res.data.image || null;
              return { ...ad, productImageUrl: productImg };
            } catch {
              return { ...ad, productImageUrl: null };
            }
          })
        );

        setAdvertisements(mergedAds);
      } catch (error) {
        console.error("Error fetching advertisements:", error);
        setAdvertisements([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAds();
  }, []);

  /** Auto rotate */
  useEffect(() => {
    if (advertisements.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % advertisements.length);
      setViewTracked(false);
    }, 5000);
    return () => clearInterval(interval);
  }, [advertisements.length]);

  /** Track view ONCE per slide */
  useEffect(() => {
    if (advertisements.length === 0 || viewTracked) return;
    const adId = advertisements[currentIndex]?.id;
    if (!adId) return;

    incrementViews(adId).catch(() =>
      console.error("Error tracking view")
    );
    setViewTracked(true);
  }, [currentIndex, advertisements, viewTracked]);

  /** Handle clicks */
  const handleClick = async () => {
    const ad = advertisements[currentIndex];
    if (!ad) return navigate("/products");
    try { await incrementClicks(ad.id); } catch {}
    navigate(`/product/detail/${ad.productId}`);
  };

  /** Handle discover click (fallback when no ads) */
  const handleDiscoverClick = () => {
    navigate("/products");
  };

  /** Jump to slide */
  const goToSlide = (index) => {
    setCurrentIndex(index);
    setViewTracked(false);
  };

  if (loading) {
    return (
      <div className="relative flex items-center justify-center" style={{ height: "450px", backgroundColor: "#FFF0F5" }}>
        <div className="animate-pulse">
          <div className="h-8 w-64 bg-gray-300 rounded mb-4 mx-auto" />
          <div className="h-4 w-48 bg-gray-200 rounded mx-auto" />
        </div>
      </div>
    );
  }

  // Fallback UI khi không có advertisements
  if (advertisements.length === 0) {
    return (
      <div className="relative w-full overflow-hidden" style={{ height: "450px" }}>
        <div 
          className="absolute inset-0" 
          style={{
            backgroundImage: `url(${bgColor})`,
            backgroundSize: "100% 100%",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "center",
            imageRendering: "-webkit-optimize-contrast",
            WebkitBackfaceVisibility: "hidden",
            backfaceVisibility: "hidden"
          }}
        >
          <div className="relative flex items-center h-full" style={{ padding: "0px 100px" }}>
            <div className="w-1/2 text-left p-8">
              <h1 className="text-4xl font-bold text-gray-800 mb-4">
                DISCOVER YOUR INNER BEAUTY WITH BLOSSOM GLOW KIT
              </h1>
              <p className="text-lg text-gray-600 mb-6">
                Great gift for yourself and loved ones
              </p>
              <button 
                onClick={handleDiscoverClick}
                className="text-white px-8 py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-pink-700 transition duration-300 cursor-pointer" 
                style={{backgroundColor : '#F5A3B7'}}
              >
                <span className="uppercase">DISCOVER NOW</span>
                <span>&rarr;</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main UI với advertisements - Full width trong khung cố định
  const ad = advertisements[currentIndex];

  return (
    <div className="relative w-full overflow-hidden" style={{ height: "450px" }}>
      <div 
        className="absolute inset-0 transition-all duration-500" 
        style={{
          backgroundImage: `url(${ad.bannerUrl || bgColor})`,
          backgroundSize: "100% 100%",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
          imageRendering: "-webkit-optimize-contrast",
          WebkitBackfaceVisibility: "hidden",
          backfaceVisibility: "hidden"
        }}
      >
        <div className="relative flex items-center justify-between h-full" style={{ padding: "0px 100px" }}>
          {/* Left text content */}
          <div className="w-full lg:w-1/2 text-left p-8 z-10">
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-lg shadow-lg">
              <h1 className="text-4xl font-bold text-black mb-4">{ad.title.toUpperCase()}</h1>
              <p className="text-lg text-gray-800 mb-6">{ad.description}</p>
              <div className="inline-block bg-pink-100 px-4 py-2 rounded-full mb-6">
                <span className="text-sm text-gray-700 font-medium">
                  Valid: {new Date(ad.startDate).toLocaleDateString()} - {new Date(ad.endDate).toLocaleDateString()}
                </span>
              </div>
              <button
                onClick={handleClick}
                className="text-white px-8 py-3 rounded-lg hover:scale-105 transition-transform shadow-lg"
                style={{ backgroundColor: "#F5A3B7", display: "block" }}>
                DISCOVER NOW →
              </button>
            </div>
          </div>

          {/* Right product image - full height */}
          {ad.productImageUrl && (
            <div className="hidden lg:flex w-1/2 items-center justify-end z-10 h-full">
              <img
                src={ad.productImageUrl}
                alt={ad.title}
                className="max-h-full max-w-full object-contain drop-shadow-2xl"
              />
            </div>
          )}
        </div>

        {/* Dots */}
        {advertisements.length > 1 && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-20">
            {advertisements.map((_, idx) => (
              <button key={idx}
                onClick={() => goToSlide(idx)}
                className={`rounded-full transition-all duration-300 ${idx === currentIndex ? "w-8 h-3 bg-pink-500" : "w-3 h-3 bg-white/70"}`}
              />
            ))}
          </div>
        )}

        {/* Arrows */}
        {advertisements.length > 1 && (
          <>
            <button
              onClick={() => goToSlide((currentIndex - 1 + advertisements.length) % advertisements.length)}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full z-20 shadow-lg transition-all"
            >
              ←
            </button>
            <button
              onClick={() => goToSlide((currentIndex + 1) % advertisements.length)}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full z-20 shadow-lg transition-all"
            >
              →
            </button>
          </>
        )}

        {/* Counter */}
        {advertisements.length > 1 && (
          <div className="absolute top-8 right-8 bg-white/90 px-4 py-2 rounded-full z-20 shadow-lg">
            <span className="text-sm font-medium text-gray-700">{currentIndex + 1} / {advertisements.length}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default Banner;