import React from 'react';

const InstagramFeed = () => {
  // Placeholder images - replace with actual Instagram feed
  const images = Array(8).fill('/images/instagram-placeholder.jpg');

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            SHARE HOW YOU BLOSSOMED WITH <span className="text-pink-500">#DESBEAUTY</span>
          </h2>
        </div>

        {/* Instagram Grid */}
        {/* <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
          {images.map((img, index) => (
            <div 
              key={index}
              className="aspect-square overflow-hidden rounded-lg group cursor-pointer"
            >
              <img 
                src={img}
                alt={`Instagram post ${index + 1}`}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
            </div>
          ))}
        </div> */}

        {/* Follow Button */}
        <div className="text-center mt-8">
          <button className="px-8 py-3 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white rounded-full font-semibold hover:shadow-lg transition-all">
            Follow us on Instagram →
          </button>
        </div>
      </div>
    </section>
  );
};

export default InstagramFeed;
