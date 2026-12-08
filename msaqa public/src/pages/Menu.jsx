import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Star, Plus, Filter } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { categoryAPI, menuAPI, getImageUrl } from '../services/api';

const Menu = () => {
  const [searchParams] = useSearchParams();
  const selectedCategoryId = searchParams.get('category');

  const { categories, menu, dispatch } = useApp();
  const [selectedCategory, setSelectedCategory] = useState(selectedCategoryId || 'all');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredMenu, setFilteredMenu] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedCategoryId) {
      setSelectedCategory(selectedCategoryId);
    }
  }, [selectedCategoryId]);

  useEffect(() => {
    filterMenu();
  }, [menu, selectedCategory, searchTerm]);

  const loadData = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const [categoriesRes, menuRes] = await Promise.all([
        categoryAPI.getCategories(),
        menuAPI.getMenu()
      ]);

      dispatch({ type: 'SET_CATEGORIES', payload: categoriesRes.data });
      dispatch({ type: 'SET_MENU', payload: menuRes.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load menu' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const filterMenu = () => {
    let filtered = menu.filter(item => item.available);

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(item =>
        item.category && item.category._id === selectedCategory
      );
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredMenu(filtered);
  };

  const handleAddToCart = (item) => {
    dispatch({ type: 'ADD_TO_CART', payload: item });
  };

  return (
    <div className="p-4 space-y-6">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-orange-500" size={20} />
        <input
          type="text"
          placeholder="Search for food..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input-field pl-12"
        />
      </div>

      {/* Category Filter */}
      <div>
        <div className="flex items-center mb-3">
          <Filter size={20} className="text-orange-600 mr-2" />
          <h3 className="text-lg font-semibold text-orange-800">Categories</h3>
        </div>

        <div className="flex space-x-3 overflow-x-auto pb-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-colors ${selectedCategory === 'all'
              ? 'bg-orange-500 text-white'
              : 'bg-gray-100 text-white hover:bg-orange-500'
              }`}
          >
            All Items
          </button>

          {categories.map((category) => (
            <button
              key={category._id}
              onClick={() => setSelectedCategory(category._id)}
              className={`px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-colors ${selectedCategory === category._id
                ? 'bg-orange-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Items Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">
            {selectedCategory === 'all' ? 'All Items' : categories.find(c => c._id === selectedCategory)?.name}
            <span className="text-orange-200 ml-2">({filteredMenu.length})</span>
          </h3>
        </div>

        {filteredMenu.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMenu.map((item) => (
              <div key={item._id} className="card hover:shadow-lg transition-shadow">
                <div className="space-y-3">
                  {/* Image */}
                  <div className="w-full h-48 bg-gray-200 rounded-lg overflow-hidden">
                    {item.image ? (
                      <img
                        src={getImageUrl(item.image)}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-4xl">
                        🍽️
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <h4 className="font-semibold text-white text-lg">{item.name}</h4>
                      <div className="flex items-center text-sm text-orange-200">
                        <Star size={14} className="text-yellow-400 mr-1" />
                        <span>4.5</span>
                      </div>
                    </div>

                    <p className="text-orange-200 text-sm line-clamp-2">{item.description}</p>

                    {item.category && (
                      <span className="inline-block bg-orange-100 text-orange-600 text-xs px-2 py-1 rounded-full">
                        {item.category.name}
                      </span>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-2xl font-bold text-orange-500">
                        ETB {item.price.toFixed(2)}
                      </span>

                      <button
                        onClick={() => handleAddToCart(item)}
                        className="btn-primary flex items-center space-x-2 px-4 py-2"
                      >
                        <Plus size={16} />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-xl font-semibold text-white mb-2">No items found</h3>
            <p className="text-orange-200">
              {searchTerm
                ? `No items match "${searchTerm}"`
                : 'No items available in this category'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Menu; 