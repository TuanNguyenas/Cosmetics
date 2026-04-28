
import CartCardSuggestion from "../Card/CartCardSuggestion";
import { getProductSuggestions } from "../../api/cartService";
import React, { useEffect, useState } from "react";

const ProductSuggestionsCarousel = () => {
    const [suggestions, setSuggestions] = useState([]);
    const [current, setCurrent] = useState(0);
    const cardsToShow = 3;

    useEffect(() => {
        async function fetchSuggestions() {
            try {
                const data = await getProductSuggestions();
                setSuggestions(data?.data || []);
            } catch (error) {
                console.error("❌ Failed to fetch product suggestions:", error);
            }
        }
        fetchSuggestions();
    }, []);

    if (!Array.isArray(suggestions) || suggestions.length === 0) {
        return (
            <div className="text-center py-4 text-gray-500">
                <p>No suggestions available</p>
            </div>
        );
    }


    // Calculate the max index for the first card in a page
    const maxIndex = suggestions.length > cardsToShow ? suggestions.length - cardsToShow : 0;

    const goTo = (idx) => setCurrent(idx);
    const prev = () => setCurrent((prev) => (prev - cardsToShow < 0 ? maxIndex : prev - cardsToShow));
    const next = () => setCurrent((prev) => (prev + cardsToShow > maxIndex ? 0 : prev + cardsToShow));

    return (
        <div id="default-carousel" className="relative w-full" data-carousel="slide">
            {/* Carousel wrapper */}
            <div className="relative h-56 overflow-hidden rounded-lg md:h-96 flex items-center justify-center">
                <div className="flex w-full h-full gap-4 justify-center items-center">
                    {suggestions.slice(current, current + cardsToShow).map((product, idx) => (
                        <div key={product.name + (current + idx)} className="flex-1 flex items-center justify-center min-w-0">
                            <CartCardSuggestion
                                product={{
                                    name: product.name,
                                    image: product.thumbnail,
                                    description: product.description,
                                    price: product.price,
                                }}
                            />
                        </div>
                    ))}
                </div>
            </div>
            {/* Slider indicators */}
            <div className="absolute z-30 flex -translate-x-1/2 bottom-5 left-1/2 space-x-3 rtl:space-x-reverse">
                {Array.from({ length: Math.ceil(suggestions.length / cardsToShow) }).map((_, idx) => (
                    <button
                        key={idx}
                        type="button"
                        className={`w-3 h-3 rounded-full ${Math.floor(current / cardsToShow) === idx ? "bg-pink-500" : "bg-gray-300"}`}
                        aria-current={Math.floor(current / cardsToShow) === idx}
                        aria-label={`Slide ${idx + 1}`}
                        onClick={() => goTo(idx * cardsToShow)}
                    />
                ))}
            </div>
            {/* Slider controls */}
            <button
                type="button"
                className="absolute top-0 left-0 z-30 flex items-center justify-center h-full px-4 cursor-pointer group focus:outline-none"
                onClick={prev}
                aria-label="Previous"
            >
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/30 gray:bg-gray-800/30 group-hover:bg-white/50 dark:group-hover:bg-gray-800/60 group-focus:ring-4 group-focus:ring-white dark:group-focus:ring-gray-800/70 group-focus:outline-none">
                    <svg className="w-4 h-4 text-white dark:text-gray-800 rtl:rotate-180" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 1 1 5l4 4" />
                    </svg>
                    <span className="sr-only">Previous</span>
                </span>
            </button>
            <button
                type="button"
                className="absolute top-0 right-0 z-30 flex items-center justify-center h-full px-4 cursor-pointer group focus:outline-none"
                onClick={next}
                aria-label="Next"
            >
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/30 gray:bg-gray-800/30 group-hover:bg-white/50 dark:group-hover:bg-gray-800/60 group-focus:ring-4 group-focus:ring-white dark:group-focus:ring-gray-800/70 group-focus:outline-none">
                    <svg className="w-4 h-4 text-white dark:text-gray-800 rtl:rotate-180" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4" />
                    </svg>
                    <span className="sr-only">Next</span>
                </span>
            </button>
        </div>
    );
};

export default ProductSuggestionsCarousel;