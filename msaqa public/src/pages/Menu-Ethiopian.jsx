import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Star, Plus, UtensilsCrossed, Heart, Clock, Leaf, Beef } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { categoryAPI, menuAPI, getImageUrl } from '../services/api';
import { ethiopianFoods, categories as testCategories } from '../data/testFoods';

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
      console.log('API not available, using test data');
      // Use test data when API is not available
      dispatch({ type: 'SET_CATEGORIES', payload: testCategories });
      dispatch({ type: 'SET_MENU', payload: ethiopianFoods });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const filterMenu = () => {
    // Use test data or API data
    const displayMenu = menu.length > 0 ? menu : ethiopianFoods;
    let filtered = displayMenu.filter(item => item.available);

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
        (item.nameEn && item.nameEn.toLowerCase().includes(searchTerm.toLowerCase())) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredMenu(filtered);
  };

  const handleAddToCart = (item) => {
    dispatch({ type: 'ADD_TO_CART', payload: item });
  };

  // Use test data or API data for categories
  const displayCategories = categories.length > 0 ? categories : testCategories;

  const getCategoryIcon = (categoryId) => {
    if (categoryId === 'veg') return <Leaf size={16} />;
    if (categoryId === 'meat') return <Beef size={16} />;
    return <UtensilsCrossed size={16} />;
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-mesaqa-brown mb-1">
          ምናሌ / Menu
        </h1>
        <p className="text-mesaqa-brown/60">
          Authentic Ethiopian cuisine / ትክክለኛ የኢትዮጵያ ምግብ
        </p>
      </div>

      {/* Search Bar - Ethiopian Style */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-mesaqa-orange" size={20} />
        <input
          type="text"
          placeholder="Search for dishes... / ምግብ ፈልግ..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-4 bg-white border-2 border-mesaqa-orange/20 rounded-2xl text-mesaqa-brown placeholder-mesaqa-brown/40 focus:outline-none focus:ring-2 focus:ring-mesaqa-orange/50 focus:border-mesaqa-orange transition-all"
        />
      </div>

      {/* Category Filter - Ethiopian Style */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <UtensilsCrossed className="text-mesaqa-orange" size={20} />
            <h3 className="text-lg font-bold text-mesaqa-brown">
              ምድቦች / Categories
            </h3>
          </div>
          <span className="text-sm text-mesaqa-brown/60">{filteredMenu.length} items</span>
        </div>

        <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-6 py-3 rounded-xl font-semibold text-sm whitespace-nowrap transition-all border-2 ${selectedCategory === 'all'
                ? 'bg-mesaqa-orange text-white border-mesaqa-dark-orange shadow-lg'
                : 'bg-white text-mesaqa-brown border-mesaqa-orange/20 hover:border-mesaqa-orange'
              }`}
          >
            All Items / ሁሉም
          </button>

          {displayCategories.map((category) => (
            <button
              key={category._id}
              onClick={() => setSelectedCategory(category._id)}
              className={`px-6 py-3 rounded-xl font-semibold text-sm whitespace-nowrap transition-all border-2 flex items-center space-x-2 ${selectedCategory === category._id
                  ? 'bg-mesaqa-orange text-white border-mesaqa-dark-orange shadow-lg'
                  : 'bg-white text-mesaqa-brown border-mesaqa-orange/20 hover:border-mesaqa-orange'
                }`}
            >
              {getCategoryIcon(category._id)}
              <span>{category.nameAm || category.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Menu Items Grid - Ethiopian Style */}
      <div>
        {filteredMenu.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMenu.map((item) => (
              <div
                key={item._id}
                className="card group cursor-pointer hover:shadow-ethiopian-lg transition-all"
              >
                {/* Image - Circular Ethiopian Style */}
                <div className="relative mb-4">
                  <div className="food-circle w-32 h-32 mx-auto bg-mesaqa-cream group-hover:scale-105 transition-transform">
                    {item.image ? (
                      <img
                        src={getImageUrl(item.image)}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-mesaqa-orange/10">
                        <UtensilsCrossed className="text-mesaqa-orange" size={48} />
                      </div>
                    )}
                  </div>

                  {/* Favorite Button */}
                  <button className="absolute top-0 right-8 w-9 h-9 bg-white rounded-full flex items-center justify-center hover:bg-mesaqa-cream transition-all shadow-md border-2 border-mesaqa-orange/20 group/fav">
                    <Heart className="text-mesaqa-orange group-hover/fav:fill-mesaqa-orange transition-all" size={18} />
                  </button>

                  {/* Category Badge */}
                  {item.category && (
                    <div className="absolute top-0 left-8">
                      <span className="inline-flex items-center space-x-1 bg-mesaqa-orange text-white text-xs px-3 py-1.5 rounded-full font-medium shadow-md">
                        {getCategoryIcon(item.category._id)}
                        <span>{item.category.nameAm || item.category.name}</span>
                      </span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="space-y-3 text-center">
                  <div>
                    <h4 className="font-bold text-mesaqa-brown text-xl mb-1 group-hover:text-mesaqa-orange transition-colors">
                      {item.name}
                    </h4>
                    {item.nameEn && (
                      <p className="text-sm text-mesaqa-brown/60">{item.nameEn}</p>
                    )}
                  </div>

                  <p className="text-mesaqa-brown/70 text-sm line-clamp-2 px-2">
                    {item.descriptionAm || item.description}
                  </p>

                  <div className="flex items-center justify-center space-x-2">
                    <Clock size={14} className="text-mesaqa-orange" />
                    <span className="text-xs text-mesaqa-brown/60">20-30 mins</span>
                    <div className="flex items-center space-x-1 bg-mesaqa-cream px-2 py-1 rounded-lg border border-mesaqa-orange/20">
                      <Star size={14} className="text-mesaqa-orange fill-mesaqa-orange" />
                      <span className="text-sm font-semibold text-mesaqa-brown">
                        {item.rating || 4.5}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t-2 border-mesaqa-orange/10">
                    <div>
                      <span className="text-2xl font-bold text-mesaqa-orange">
                        {item.price.toFixed(2)}
                      </span>
                      <span className="text-mesaqa-brown/60 text-sm ml-1">ብር</span>
                    </div>

                    <button
                      onClick={() => handleAddToCart(item)}
                      className="bg-mesaqa-orange hover:bg-mesaqa-dark-orange text-white px-5 py-2.5 rounded-xl font-semibold transition-all hover:scale-105 shadow-md border-2 border-mesaqa-dark-orange flex items-center space-x-2"
                    >
                      <Plus size={18} strokeWidth={2.5} />
                      <span>Add / ጨምር</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-mesaqa-cream rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-mesaqa-orange/20">
              <UtensilsCrossed className="text-mesaqa-orange" size={48} />
            </div>
            <h3 className="text-2xl font-bold text-mesaqa-brown mb-2">
              No items found / ምንም አልተገኘም
            </h3>
            <p className="text-mesaqa-brown/60 max-w-sm mx-auto">
              {searchTerm
                ? `We couldn't find any dishes matching "${searchTerm}".`
                : 'No items available in this category at the moment.'
              }
            </p>
          </div>
        )}
      </div>

      {/* Ethiopian Pattern Decoration */}
      <div className="py-6">
        <div className="border-t-2 border-mesaqa-orange/20 pt-6 text-center">
          <p className="text-mesaqa-brown/60 text-sm">
            🇪🇹 Authentic Ethiopian & Eritrean Cuisine
          </p>
        </div>
      </div>
    </div>
  );
};

export default Menu;
