import React from 'react';
import fin from '../../assets/images/fin.png';

const SkinQuiz = () => {
  return (
    <section className="py-16 bg-gradient-to-r from-pink-50 via-purple-50 to-pink-50">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center text-center space-y-8">
          {/* Circular Image Container */}
          <div className="relative w-64 h-64 md:w-80 md:h-80">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-pink-200 to-purple-200 animate-pulse"></div>
            <div className="relative w-full h-full rounded-full overflow-hidden border-8 border-white shadow-2xl">
              <img 
                src={fin} 
                alt="The Skin Quiz"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          
          {/* Text Content */}
          <div className="space-y-4 max-w-2xl">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800">
              The Skin Quiz
            </h2>
            <p className="text-lg text-gray-600">
              Meet the quiz that will create a routine just for you. Get the kit created just for you.
            </p>
            <button className="px-10 py-4 bg-pink-500 text-white rounded-full text-lg font-semibold hover:bg-pink-600 transition-colors shadow-lg hover:shadow-xl">
              Take the Quiz →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SkinQuiz;
