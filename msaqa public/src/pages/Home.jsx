import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Star, Clock, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { categoryAPI, menuAPI, getImageUrl } from '../services/api';
import { ethiopianFoods, categories as testCategories } from '../data/testFoods';

const Home = () => {
  const { user, categories, menu, dispatch } = useApp();
  const navigate = useNavigate();
  const [ads, setAds] = useState([]);

  useEffect(() => {
    loadData();
    fetchAds();
  }, []);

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

  const fetchAds = async () => {
    try {
      const res = await fetch('https://api.msaqa.com/api/ads?nocache=' + Date.now());
      const data = await res.json();
      setAds(data.filter(ad => ad.active));
    } catch (error) {
      console.log('Ads not available:', error);
    }
  };

  // Use test data or API data
  const displayMenu = menu.length > 0 ? menu : ethiopianFoods;
  const displayCategories = categories.length > 0 ? categories : testCategories;
  const featuredMenu = displayMenu.filter(item => item.available).slice(0, 6);

  return (
    <div className="space-y-6 pb-6 bg-[#1a1a1a] min-h-screen">
      {/* Welcome Banner - Ethiopian Style */}
      <div className="bg-mesaqa-orange px-6 py-8 relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-32 h-32 border-4 border-white/20 rounded-full -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 border-4 border-white/20 rounded-full -ml-12 -mb-12"></div>

        <div className="relative">
          <p className="text-white/90 text-sm mb-1">እንኳን ደህና መጡ / Welcome,</p>
          <h2 className="text-3xl font-bold text-white mb-3">
            {user?.name || 'Guest'}
          </h2>
          <div className="flex items-center space-x-4 text-white/90 text-sm">
            <div className="flex items-center">
              <Clock size={16} className="mr-1" />
              <span>30-40 mins</span>
            </div>
            <div className="flex items-center">
              <MapPin size={16} className="mr-1" />
              <span>Addis Ababa</span>
            </div>
          </div>
        </div>
      </div>

      {/* Advertisement Carousel - Circular Style */}
      {ads.length > 0 && (
        <div className="px-4">
          <div className="relative overflow-hidden rounded-3xl shadow-ethiopian-lg border-4 border-mesaqa-orange/30">
            <div className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide">
              {ads.map((ad) => (
                <div
                  key={ad._id}
                  className="min-w-full snap-center relative"
                >
                  {ad.images && ad.images.length > 0 && (
                    <img
                      src={`https://api.msaqa.com${ad.images[0]}`}
                      alt={ad.title}
                      className="w-full h-56 object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-mesaqa-brown/90 via-mesaqa-brown/40 to-transparent flex flex-col justify-end p-6">
                    <h2 className="text-2xl font-bold text-white mb-2">{ad.title}</h2>
                    <p className="text-sm text-white/90 mb-4">{ad.description}</p>
                    <button
                      onClick={() => navigate('/menu')}
                      className="bg-white text-mesaqa-orange px-6 py-3 rounded-xl font-bold transition-all hover:bg-mesaqa-cream w-max flex items-center space-x-2 border-2 border-white"
                    >
                      <span>ምግብ ይዘዙ / Order Now</span>
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Categories Section - Ethiopian Style */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold text-white">ምድቦች / Categories</h3>
            <p className="text-sm text-gray-400">Explore our traditional menu</p>
          </div>
          <button
            onClick={() => navigate('/menu')}
            className="text-mesaqa-orange text-sm font-bold flex items-center hover:text-mesaqa-dark-orange transition-colors"
          >
            View All
            <ArrowRight size={16} className="ml-1" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {displayCategories.slice(0, 8).map((category) => (
            <button
              key={category._id}
              onClick={() => navigate(`/menu?category=${category._id}`)}
              className="group"
            >
              <div className="category-card">
                {/* Circular image container like flyer */}
                <div className="food-circle w-full mx-auto mb-2 group-hover:scale-105 transition-transform">
                  {category.image ? (
                    <img
                      src={getImageUrl(category.image)}
                      alt={category.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-mesaqa-orange/10">
                      <span className="text-2xl">🍽️</span>
                    </div>
                  )}
                </div>
                <h4 className="font-semibold text-white text-xs text-center group-hover:text-mesaqa-orange transition-colors leading-tight">
                  {category.name}
                </h4>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Popular Items - Ethiopian Style with Circular Images */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold text-white">ተወዳጅ ምግቦች / Popular Dishes</h3>
            <p className="text-sm text-gray-400">Most ordered this week</p>
          </div>
          <button
            onClick={() => navigate('/menu')}
            className="text-mesaqa-orange text-sm font-bold flex items-center hover:text-mesaqa-dark-orange transition-colors"
          >
            View All
            <ArrowRight size={16} className="ml-1" />
          </button>
        </div>

        <div className="space-y-4">
          {featuredMenu.map((item, index) => (
            <div
              key={item._id}
              className="bg-mesaqa-orange border-2 border-mesaqa-dark-orange rounded-2xl p-4 hover:shadow-xl hover:shadow-mesaqa-orange/50 transition-all duration-200 shadow-md group cursor-pointer"
            >
              <div className="flex items-center space-x-4">
                {/* Circular image like flyer */}
                <div className="flex-shrink-0 relative">
                  <div className="food-circle w-20 h-20 bg-white group-hover:scale-105 transition-transform border-white">
                    {item.image ? (
                      <img
                        src={getImageUrl(item.image)}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-mesaqa-orange/20">
                        <span className="text-2xl">🍽️</span>
                      </div>
                    )}
                  </div>
                  {/* Rank badge */}
                  <div className="absolute -top-2 -left-2 w-7 h-7 bg-white rounded-full flex items-center justify-center text-mesaqa-orange text-sm font-bold shadow-lg border-2 border-mesaqa-orange">
                    {index + 1}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-white text-lg group-hover:text-black transition-colors">
                    {item.name}
                  </h4>
                  <p className="text-sm text-white/80 line-clamp-1 mt-1">
                    {item.description}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <div>
                      <span className="text-2xl font-bold text-white">
                        {item.price.toFixed(2)}
                      </span>
                      <span className="text-white/80 text-sm ml-1">ብር</span>
                    </div>
                    <div className="flex items-center space-x-1 bg-white px-2 py-1 rounded-lg">
                      <Star size={14} className="text-mesaqa-orange fill-mesaqa-orange" />
                      <span className="text-sm font-semibold text-mesaqa-orange">4.5</span>
                    </div>
                  </div>
                </div>

                {/* Add Button */}
                <button
                  onClick={() => dispatch({ type: 'ADD_TO_CART', payload: item })}
                  className="flex-shrink-0 w-10 h-10 bg-white hover:bg-gray-100 rounded-xl flex items-center justify-center transition-all hover:scale-110 shadow-md"
                >
                  <span className="text-mesaqa-orange text-xl font-bold">+</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ethiopian Pattern Decoration */}
      <div className="px-4 py-6">
        <div className="border-t-2 border-mesaqa-orange/20 pt-6 text-center">
          <p className="text-gray-400 text-sm">
            🇪🇹 Authentic Ethiopian & Eritrean Cuisine
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;
