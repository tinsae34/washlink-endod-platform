import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { categoryAPI, menuAPI } from '../services/api';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';

const Home = () => {
  const navigate = useNavigate();
  const { state, dispatch } = useApp();
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [categoriesRes, productsRes] = await Promise.all([
        categoryAPI.getAll(),
        menuAPI.getAll({ limit: 6 })
      ]);
      
      setCategories(categoriesRes.data || []);
      setFeaturedProducts(productsRes.data || []);
      dispatch({ type: 'SET_CATEGORIES', payload: categoriesRes.data || [] });
      dispatch({ type: 'SET_PRODUCTS', payload: productsRes.data || [] });
    } catch (error) {
      console.error('Error loading data:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load data' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-bercha-primary to-bercha-secondary text-white px-6 py-6 rounded-b-3xl shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm opacity-90 mb-1">Hi, Loly! 👋</p>
            <h2 className="text-xl font-bold mb-2">Premium Khat delivered fresh 🌿</h2>
          </div>
          <button
            onClick={() => navigate('/menu')}
            className="bg-white text-bercha-primary px-4 py-2 rounded-xl font-semibold hover:bg-bercha-light transition-all flex items-center space-x-1"
          >
            <span>Menu</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <div className="mx-4">
        <div className="bg-gradient-to-br from-bercha-dark to-bercha-primary rounded-3xl overflow-hidden shadow-xl relative h-48">
          <div className="absolute inset-0 bg-black bg-opacity-30"></div>
          <div className="relative z-10 p-6 h-full flex flex-col justify-center">
            <h1 className="text-3xl font-bold text-white mb-2">Premium Bercha</h1>
            <p className="text-white text-lg opacity-90">Fresh Khat delivered fast</p>
          </div>
          
          {/* Decorative elements */}
          <div className="absolute right-0 bottom-0 w-32 h-32 bg-white bg-opacity-10 rounded-tl-full"></div>
        </div>
      </div>

      {/* Categories Section */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-900">Categories</h3>
          <button
            onClick={() => navigate('/menu')}
            className="text-bercha-primary text-sm font-semibold flex items-center hover:underline"
          >
            View All
            <ArrowRight size={16} className="ml-1" />
          </button>
        </div>

        {loading ? (
          <div className="flex space-x-3 overflow-x-auto pb-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="min-w-[80px] h-28 bg-gray-200 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map((category) => (
              <CategoryCard
                key={category._id || category.id}
                category={category}
                onClick={() => navigate(`/menu?category=${category._id || category.id}`)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Special Offers Section */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Sparkles className="text-yellow-500" size={24} />
            <h3 className="text-xl font-bold text-gray-900">Special Offers</h3>
          </div>
          <button className="bg-bercha-light text-bercha-primary px-4 py-1 rounded-lg text-sm font-semibold">
            Filter
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-64 bg-gray-200 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id || product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>No products available</p>
          </div>
        )}
      </div>

      {/* Quick Info Banner */}
      <div className="mx-4 bg-bercha-light border-2 border-bercha-primary rounded-2xl p-4">
        <div className="flex items-center space-x-3">
          <div className="bg-bercha-primary text-white p-3 rounded-full">
            <Sparkles size={24} />
          </div>
          <div>
            <h4 className="font-bold text-bercha-dark">Fresh Quality Guaranteed</h4>
            <p className="text-sm text-gray-600">Get your khat delivered fresh to your door</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
