import { useState, useEffect } from 'react';
import { useToast } from './useToast';

/**
 * Custom hook for API calls with loading, error handling, and success states
 * @param {Function} apiFunction - The API function to call
 * @param {Object} options - Configuration options
 * @returns {Object} - { data, loading, error, refetch, mutate }
 */
export const useApi = (apiFunction, options = {}) => {
  const {
    immediate = true,
    initialData = null,
    onSuccess = null,
    onError = null,
    showSuccessToast = false,
    showErrorToast = true,
    successMessage = 'Operation successful',
    transform = null,
  } = options;

  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const toast = useToast();

  const execute = async (...args) => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiFunction(...args);
      const responseData = response.data;
      
      // Transform data if transformer function provided
      const finalData = transform ? transform(responseData) : responseData;
      
      setData(finalData);

      if (showSuccessToast) {
        toast.success(successMessage);
      }

      if (onSuccess) {
        onSuccess(finalData);
      }

      return { data: finalData, error: null };
    } catch (err) {
      const errorMessage = err.response?.data?.detail || err.message || 'An error occurred';
      setError(errorMessage);

      if (showErrorToast) {
        toast.error(errorMessage);
      }

      if (onError) {
        onError(err);
      }

      return { data: null, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, []);

  return {
    data,
    loading,
    error,
    refetch: execute,
    mutate: setData,
    execute,
  };
};

/**
 * Hook for mutation operations (POST, PUT, DELETE)
 */
export const useMutation = (apiFunction, options = {}) => {
  return useApi(apiFunction, { ...options, immediate: false });
};
