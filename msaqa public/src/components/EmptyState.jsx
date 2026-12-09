import React from 'react';
import { ShoppingBag, Search, FileQuestion, AlertCircle } from 'lucide-react';

const EmptyState = ({ 
  type = 'default', 
  title, 
  description, 
  action,
  icon: CustomIcon 
}) => {
  const presets = {
    cart: {
      icon: ShoppingBag,
      title: 'Your cart is empty',
      description: 'Add items from the menu to get started',
    },
    search: {
      icon: Search,
      title: 'No results found',
      description: 'Try adjusting your search terms',
    },
    orders: {
      icon: FileQuestion,
      title: 'No orders yet',
      description: 'Your order history will appear here',
    },
    error: {
      icon: AlertCircle,
      title: 'Something went wrong',
      description: 'Please try again later',
    },
    default: {
      icon: FileQuestion,
      title: 'Nothing to show',
      description: 'There is no data available',
    },
  };

  const preset = presets[type] || presets.default;
  const Icon = CustomIcon || preset.icon;
  const finalTitle = title || preset.title;
  const finalDescription = description || preset.description;

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="bg-gray-100 rounded-full p-6 mb-4">
        <Icon className="w-12 h-12 text-gray-400" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        {finalTitle}
      </h3>
      <p className="text-gray-500 mb-6 max-w-sm">
        {finalDescription}
      </p>
      {action && (
        <button
          onClick={action.onClick}
          className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
