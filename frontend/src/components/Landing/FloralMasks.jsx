import React from 'react';
import set from '../../assets/images/set.png';
const FloralMasks = () => {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          {/* Left side - Image */}
          <div className="relative">
            <div className="aspect-square rounded-lg overflow-hidden bg-gradient-to-br from-pink-100 to-orange-100">
              <img 
                src={set}
                alt="Floral Essence Masks"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          
          {/* Right side - Text content */}
          <div className="space-y-6">
            <h2 className="text-4xl font-bold text-gray-800">
              Floral Essence Masks Sets
            </h2>
            <p className="text-gray-600 leading-relaxed">
              Immerse yourself in a relaxing spa-at-home experience with our Floral Essence Masks Sets. These sheet masks are infused with nourishing floral extracts that'll help make your skin smoother, brighter, and more radiant than ever before. Embrace the elegance of flowers and bloom into your best self with Des Beauty.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="px-4 py-2 bg-pink-100 text-pink-600 rounded-full text-sm font-medium">#cleanser</span>
              <span className="px-4 py-2 bg-pink-100 text-pink-600 rounded-full text-sm font-medium">#serum</span>
              <span className="px-4 py-2 bg-pink-100 text-pink-600 rounded-full text-sm font-medium">#shopping</span>
              <span className="px-4 py-2 bg-pink-100 text-pink-600 rounded-full text-sm font-medium">#sunscreen</span>
              <span className="px-4 py-2 bg-pink-100 text-pink-600 rounded-full text-sm font-medium">#trending</span>
            </div>
            <div className="flex gap-4">
              <button className="px-8 py-3 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition-colors">
                Discover Now →
              </button>
              <button className="px-8 py-3 border-2 border-pink-500 text-pink-500 rounded-full hover:bg-pink-50 transition-colors">
                Explore More →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FloralMasks;
