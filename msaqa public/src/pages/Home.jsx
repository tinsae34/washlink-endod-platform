import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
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
    <div className="p-4 space-y-6">

      {/* 🧾 Advertisement Section */}
      {ads.length > 0 && (
        <div className=" relative overflow-hidden rounded-2xl shadow-md">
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
                    className="w-full h-56 sm:h-72 object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-black bg-opacity-40 flex flex-col justify-end p-6 text-white">
                  <h2 className="text-2xl sm:text-3xl font-bold">{ad.title}</h2>
                  <p className="text-sm sm:text-base text-orange-200 mt-1">{ad.description}</p>
                  <button
                    onClick={() => navigate('/menu')}
                    className="mt-3 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg w-max transition"
                  >
                    Order Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Categories Section */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-white">Categories</h3>
        <button
          onClick={() => navigate('/menu')}
          className="text-orange-500 text-sm font-medium flex items-center"
        >
          View All <ArrowRight size={16} className="ml-1" />
        </button>
      </div>

      <div className="overflow-x-auto scrollbar-hide">
        <div className="flex space-x-3 sm:grid sm:grid-cols-2 sm:gap-3">
          {categories.slice(0, 8).map((category) => (
            <button
              key={category._id}
              onClick={() => navigate(`/menu?category=${category._id}`)}
              className="min-w-[140px] sm:min-w-0 card hover:shadow-md transition-shadow p-4 text-center flex-shrink-0"
            >
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2 overflow-hidden">
                {category.image ? (
                  <img
                    src={getImageUrl(category.image)}
                    alt={category.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-2xl">🍽️</span>
                )}
              </div>
              <h4 className="font-medium text-white">{category.name}</h4>

            </button>
          ))}
        </div>
      </div>

      {/* Popular Items */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-white">Popular Items</h3>
          <button
            onClick={() => navigate('/menu')}
            className="text-orange-500 text-sm font-medium flex items-center"
          >
            View All <ArrowRight size={16} className="ml-1" />
          </button>
        </div>

        <div className="space-y-3">
          {featuredMenu.map((item) => (
            <div key={item._id} className="card hover:shadow-md transition-shadow">
              <div className="flex space-x-4">
                <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                  {item.image ? (
                    <img
                      src={getImageUrl(item.image)}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      🍽️
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-white truncate">{item.name}</h4>
                  <p className="text-sm text-orange-200 line-clamp-2">{item.description}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-lg font-bold text-orange-500">
                      ETB {item.price.toFixed(2)}
                    </span>
                    <div className="flex items-center text-sm text-orange-200">
                      <Star size={14} className="text-yellow-400 mr-1" />
                      <span>4.5</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => dispatch({ type: 'ADD_TO_CART', payload: item })}
                  className="bg-orange-500 hover:bg-orange-600 text-white p-2 rounded-lg transition-colors"
                >
                  <span className="text-lg">+</span>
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
