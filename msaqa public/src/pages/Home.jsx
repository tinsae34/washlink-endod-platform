import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Star, TrendingUp, Sparkles, ChefHat, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { categoryAPI, menuAPI, getImageUrl } from '../services/api';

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
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load data' });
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
      console.error('Failed to fetch ads:', error);
    }
  };

  const featuredMenu = menu.filter(item => item.available).slice(0, 6);

  return (
    <div className="space-y-6 pb-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 px-6 py-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-orange-100 text-sm mb-1">Welcome back,</p>
            <h2 className="text-2xl font-bold text-white">
              {user?.name || 'Food Lover'}
            </h2>
            <p className="text-orange-100 text-sm mt-2 flex items-center">
              <Clock size={14} className="mr-1" />
              Delivery in 30-40 mins
            </p>
          </div>
          <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
            <ChefHat className="text-white" size={32} />
          </div>
        </div>
      </div>

      {/* Advertisement Carousel */}
      {ads.length > 0 && (
        <div className="px-4">
          <div className="relative overflow-hidden rounded-3xl shadow-2xl">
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
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col justify-end p-6">
                    <div className="flex items-center space-x-2 mb-2">
                      <Sparkles className="text-orange-400" size={16} />
                      <span className="text-xs text-orange-400 font-semibold uppercase tracking-wide">
                        Special Offer
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">{ad.title}</h2>
                    <p className="text-sm text-slate-300 mb-4">{ad.description}</p>
                    <button
                      onClick={() => navigate('/menu')}
                      className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl w-max flex items-center space-x-2"
                    >
                      <span>Order Now</span>
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Carousel Indicators */}
            {ads.length > 1 && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {ads.map((_, index) => (
                  <div key={index} className="w-2 h-2 rounded-full bg-white/50"></div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Categories Section */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-white">Categories</h3>
            <p className="text-sm text-slate-400">Explore our menu</p>
          </div>
          <button
            onClick={() => navigate('/menu')}
            className="text-orange-500 text-sm font-semibold flex items-center hover:text-orange-400 transition-colors"
          >
            View All
            <ArrowRight size={16} className="ml-1" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {categories.slice(0, 8).map((category) => (
            <button
              key={category._id}
              onClick={() => navigate(`/menu?category=${category._id}`)}
              className="group"
            >
              <div className="backdrop-blur-xl bg-slate-800/50 hover:bg-slate-800/80 border border-slate-700/50 rounded-2xl p-4 transition-all duration-200 hover:scale-105 hover:shadow-xl hover:border-orange-500/50">
                <div className="w-14 h-14 bg-gradient-to-br from-orange-500/20 to-orange-600/20 rounded-xl flex items-center justify-center mx-auto mb-2 overflow-hidden group-hover:from-orange-500/30 group-hover:to-orange-600/30 transition-all">
                  {category.image ? (
                    <img
                      src={getImageUrl(category.image)}
                      alt={category.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ChefHat className="text-orange-500" size={24} />
                  )}
                </div>
                <h4 className="font-medium text-white text-xs text-center group-hover:text-orange-400 transition-colors">
                  {category.name}
                </h4>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Popular Items */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <TrendingUp className="text-orange-500" size={20} />
            <div>
              <h3 className="text-xl font-bold text-white">Popular Dishes</h3>
              <p className="text-sm text-slate-400">Most ordered this week</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/menu')}
            className="text-orange-500 text-sm font-semibold flex items-center hover:text-orange-400 transition-colors"
          >
            View All
            <ArrowRight size={16} className="ml-1" />
          </button>
        </div>

        <div className="space-y-3">
          {featuredMenu.map((item, index) => (
            <div
              key={item._id}
              className="backdrop-blur-xl bg-slate-800/50 border border-slate-700/50 rounded-2xl p-4 hover:bg-slate-800/80 hover:border-orange-500/50 transition-all duration-200 hover:shadow-xl group"
            >
              <div className="flex space-x-4">
                {/* Rank Badge */}
                <div className="flex-shrink-0 relative">
                  <div className="w-20 h-20 bg-gradient-to-br from-slate-700 to-slate-800 rounded-xl overflow-hidden">
                    {item.image ? (
                      <img
                        src={getImageUrl(item.image)}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ChefHat className="text-slate-500" size={32} />
                      </div>
                    )}
                  </div>
                  <div className="absolute -top-2 -left-2 w-6 h-6 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg">
                    {index + 1}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-white text-lg truncate group-hover:text-orange-400 transition-colors">
                    {item.name}
                  </h4>
                  <p className="text-sm text-slate-400 line-clamp-1 mt-1">
                    {item.description}
                  </p>
                  <div className="flex items-center justify-between mt-3">
                    <div>
                      <span className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">
                        {item.price.toFixed(2)}
                      </span>
                      <span className="text-slate-400 text-sm ml-1">ETB</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-1 bg-slate-700/50 px-2 py-1 rounded-lg">
                        <Star size={14} className="text-yellow-400 fill-yellow-400" />
                        <span className="text-sm font-semibold text-white">4.5</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Add Button */}
                <button
                  onClick={() => dispatch({ type: 'ADD_TO_CART', payload: item })}
                  className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 rounded-xl flex items-center justify-center transition-all hover:scale-110 shadow-lg group-hover:shadow-orange-500/50"
                >
                  <span className="text-white text-xl font-bold">+</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;
