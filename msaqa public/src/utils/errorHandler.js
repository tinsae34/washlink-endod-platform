/**
 * Extract error message from various error formats
 */
export const getErrorMessage = (error) => {
  // Axios error response
  if (error.response?.data) {
    // FastAPI validation error format
    if (error.response.data.detail) {
      if (Array.isArray(error.response.data.detail)) {
        return error.response.data.detail
          .map(err => err.msg || err.message)
          .join(', ');
      }
      return error.response.data.detail;
    }
    
    // Other error formats
    if (error.response.data.message) {
      return error.response.data.message;
    }
    
    if (error.response.data.error) {
      return error.response.data.error;
    }
  }

  // Axios error without response (network error, etc.)
  if (error.message) {
    return error.message;
  }

  // Fallback
  return 'An unexpected error occurred. Please try again.';
};

/**
 * Check if error is a network error
 */
export const isNetworkError = (error) => {
  return !error.response && error.message === 'Network Error';
};

/**
 * Check if error is an authentication error
 */
export const isAuthError = (error) => {
  return error.response?.status === 401 || error.response?.status === 403;
};

/**
 * Check if error is a validation error
 */
export const isValidationError = (error) => {
  return error.response?.status === 422;
};

/**
 * Handle API error with appropriate user feedback
 */
export const handleApiError = (error, toast, options = {}) => {
  const {
    showToast = true,
    redirectOnAuth = false,
    defaultMessage = 'Something went wrong. Please try again.',
  } = options;

  const message = getErrorMessage(error) || defaultMessage;

  if (showToast) {
    if (isNetworkError(error)) {
      toast.error('Network error. Please check your connection.');
    } else if (isAuthError(error)) {
      toast.error('Authentication required. Please log in.');
      if (redirectOnAuth && typeof window !== 'undefined') {
        setTimeout(() => {
          window.location.href = '/auth';
        }, 2000);
      }
    } else if (isValidationError(error)) {
      toast.error(`Validation error: ${message}`);
    } else {
      toast.error(message);
    }
  }

  // Log error for debugging
  console.error('API Error:', error);

  return message;
};
