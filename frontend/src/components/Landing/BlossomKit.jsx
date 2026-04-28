import React from 'react';
import kit from '../../assets/images/kit.png';
const BlossomKit = () => {
  return (
    <section className="py-16 bg-gradient-to-r from-pink-50 to-white">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          {/* Left side - Text content */}
          <div className="space-y-6">
            <h2 className="text-4xl font-bold text-gray-800">
              Blossom Glow Kit
            </h2>
            <p className="text-gray-600 leading-relaxed">
              Revive your skin's natural glow with our latest Blossom Kit. Nourishing facial cleansers and toners combine with hydrating serums and sun protection to help make your face glow like never before. Shop now and feel the difference with Des Beauty.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="px-4 py-2 bg-pink-100 text-pink-600 rounded-full text-sm font-medium">#cleanser</span>
              <span className="px-4 py-2 bg-pink-100 text-pink-600 rounded-full text-sm font-medium">#serum</span>
              <span className="px-4 py-2 bg-pink-100 text-pink-600 rounded-full text-sm font-medium">#toner</span>
              <span className="px-4 py-2 bg-pink-100 text-pink-600 rounded-full text-sm font-medium">#sunscreen</span>
              <span className="px-4 py-2 bg-pink-100 text-pink-600 rounded-full text-sm font-medium">#shopping</span>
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
          
          {/* Right side - Image */}
          <div className="relative">
            <div className="aspect-square rounded-lg overflow-hidden bg-pink-100">
              <img 
                src={kit} 
                alt="Blossom Glow Kit"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BlossomKit;
