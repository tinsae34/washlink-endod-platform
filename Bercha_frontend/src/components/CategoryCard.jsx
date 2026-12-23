import React from 'react';
import { Leaf } from 'lucide-react';
import { getImageUrl } from '../services/api';

const CategoryCard = ({ category, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center space-y-2 p-4 bg-bercha-light rounded-2xl hover:bg-bercha-primary hover:text-white transition-all duration-200 group min-w-[80px]"
    >
      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
        {category.image ? (
          <img
            src={getImageUrl(category.image)}
            alt={category.name}
            className="w-12 h-12 object-cover rounded-full"
          />
        ) : (
          <Leaf size={32} className="text-bercha-primary" />
        )}
      </div>
      <span className="text-sm font-semibold text-center">{category.name}</span>
    </button>
  );
};

export default CategoryCard;
