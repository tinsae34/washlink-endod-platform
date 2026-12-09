import { useApp } from '../context/AppContext';

let toastId = 0;

export const useToast = () => {
  const { dispatch } = useApp();

  const showToast = (message, type = 'info', duration = 5000) => {
    const id = ++toastId;
    
    dispatch({
      type: 'ADD_TOAST',
      payload: {
        id,
        message,
        type,
        duration,
      },
    });

    return id;
  };

  return {
    success: (message, duration) => showToast(message, 'success', duration),
    error: (message, duration) => showToast(message, 'error', duration),
    warning: (message, duration) => showToast(message, 'warning', duration),
    info: (message, duration) => showToast(message, 'info', duration),
    showToast,
  };
};
