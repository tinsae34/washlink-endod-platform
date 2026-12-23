import React from 'react';
import { Plus, Leaf } from 'lucide-react';
import { getImageUrl } from '../services/api';
import { useApp } from '../context/AppContext';

const ProductCard = ({ product }) => {
  const { dispatch } = useApp();

  const handleAddToCart = () => {
    dispatch({ type: 'ADD_TO_CART', payload: product });
  };

  // Calculate discount percentage if there's an original price
  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPercent = hasDiscount 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="card hover:shadow-xl transition-all duration-200 group relative overflow-hidden">
      {/* Discount Badge */}
      {hasDiscount && (
        <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full z-10">
          {discountPercent}% OFF
        </div>
      )}

      {/* Product Image */}
      <div className="relative w-full h-48 bg-gray-100 rounded-xl overflow-hidden mb-3">
        {product.image ? (
          <img
            src={getImageUrl(product.image)}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Leaf size={64} className="text-bercha-primary opacity-30" />
          </div>
        )}
        
        {!product.available && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <span className="text-white font-bold text-lg">Out of Stock</span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="space-y-2">
        <h3 className="font-bold text-lg text-gray-900 line-clamp-1">
          {product.name}
        </h3>
        
        {product.description && (
          <p className="text-sm text-gray-600 line-clamp-2">
            {product.description}
          </p>
        )}

        <div className="flex items-center justify-between pt-2">
          <div>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-bold text-bercha-primary">
                {product.price} ብር
              </span>
              {hasDiscount && (
                <span className="text-sm text-gray-400 line-through">
                  {product.originalPrice} ብር
                </span>
              )}
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={!product.available}
            className={`p-3 rounded-xl transition-all ${
              product.available
                ? 'bg-bercha-primary hover:bg-bercha-secondary text-white hover:scale-110'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Plus size={20} strokeWidth={3} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
