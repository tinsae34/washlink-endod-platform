import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Star, Plus, SlidersHorizontal, ChefHat, Heart, Clock } from 'lucide-react';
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
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-orange-500" size={20} />
        <input
          type="text"
          placeholder="Search for delicious food..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-4 bg-slate-800/50 border border-slate-700/50 rounded-2xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 backdrop-blur-xl transition-all"
        />
      </div>

      {/* Category Filter */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <SlidersHorizontal className="text-orange-500" size={20} />
            <h3 className="text-lg font-bold text-white">Categories</h3>
          </div>
          <span className="text-sm text-slate-400">{filteredMenu.length} items</span>
        </div>

        <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-6 py-3 rounded-xl font-semibold text-sm whitespace-nowrap transition-all ${selectedCategory === 'all'
                ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/50'
                : 'bg-slate-800/50 text-slate-300 hover:bg-slate-800 border border-slate-700/50'
              }`}
          >
            All Items
          </button>

          {categories.map((category) => (
            <button
              key={category._id}
              onClick={() => setSelectedCategory(category._id)}
              className={`px-6 py-3 rounded-xl font-semibold text-sm whitespace-nowrap transition-all ${selectedCategory === category._id
                  ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/50'
                  : 'bg-slate-800/50 text-slate-300 hover:bg-slate-800 border border-slate-700/50'
                }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Items Grid */}
      <div>
        {filteredMenu.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMenu.map((item) => (
              <div
                key={item._id}
                className="backdrop-blur-xl bg-slate-800/50 border border-slate-700/50 rounded-2xl overflow-hidden hover:bg-slate-800/80 hover:border-orange-500/50 transition-all duration-200 hover:shadow-xl hover:shadow-orange-500/10 group"
              >
                {/* Image */}
                <div className="relative w-full h-48 bg-gradient-to-br from-slate-700 to-slate-800 overflow-hidden">
                  {item.image ? (
                    <img
                      src={getImageUrl(item.image)}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ChefHat className="text-slate-600" size={48} />
                    </div>
                  )}

                  {/* Favorite Button */}
                  <button className="absolute top-3 right-3 w-9 h-9 bg-black/50 backdrop-blur-xl rounded-full flex items-center justify-center hover:bg-black/70 transition-all group/fav">
                    <Heart className="text-white group-hover/fav:text-red-500 group-hover/fav:fill-red-500 transition-all" size={18} />
                  </button>

                  {/* Category Badge */}
                  {item.category && (
                    <div className="absolute bottom-3 left-3">
                      <span className="inline-flex items-center space-x-1 bg-black/50 backdrop-blur-xl text-white text-xs px-3 py-1.5 rounded-full font-medium">
                        <ChefHat size={12} />
                        <span>{item.category.name}</span>
                      </span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <h4 className="font-bold text-white text-lg group-hover:text-orange-400 transition-colors">
                      {item.name}
                    </h4>
                    <div className="flex items-center space-x-1 bg-slate-700/50 px-2 py-1 rounded-lg">
                      <Star size={14} className="text-yellow-400 fill-yellow-400" />
                      <span className="text-sm font-semibold text-white">4.5</span>
                    </div>
                  </div>

                  <p className="text-slate-400 text-sm line-clamp-2">{item.description}</p>

                  <div className="flex items-center space-x-2 text-xs text-slate-400">
                    <Clock size={14} />
                    <span>20-30 mins</span>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <span className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">
                        {item.price.toFixed(2)}
                      </span>
                      <span className="text-slate-400 text-sm ml-1">ETB</span>
                    </div>

                    <button
                      onClick={() => handleAddToCart(item)}
                      className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-5 py-2.5 rounded-xl font-semibold transition-all hover:scale-105 shadow-lg hover:shadow-orange-500/50 flex items-center space-x-2"
                    >
                      <Plus size={18} strokeWidth={2.5} />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-slate-800/50 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <ChefHat className="text-slate-600" size={48} />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">No items found</h3>
            <p className="text-slate-400 max-w-sm mx-auto">
              {searchTerm
                ? `We couldn't find any dishes matching "${searchTerm}". Try another search!`
                : 'No items available in this category at the moment.'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Menu; 