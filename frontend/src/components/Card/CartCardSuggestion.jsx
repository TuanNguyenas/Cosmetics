
import { addProductToCart } from "../../api/cartService";
import React from "react";

const CartCardSuggestion = ({ product }) => {
    const handleAddToCart = () => {
        addProductToCart(product);
    };

    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col items-center p-4 mb-4 transition hover:shadow-lg">
            <img
                src={product.image}
                alt={product.name}
                className="w-24 h-24 object-cover rounded-md mb-2 border"
            />
            <p className="text-lg font-semibold text-gray-800 mb-1">{product.name}</p>
            <button
                onClick={handleAddToCart}
                className="px-4 py-2 bg-pink-500 text-white rounded hover:bg-pink-600 transition font-medium shadow"
            >
                Add
            </button>
        </div>
    );
};

export default CartCardSuggestion;