import React, { useEffect } from 'react';
import { Toast, ToastContainer } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { removeToast } from '../redux/slices/toastSlice';
const ToastNotification = () => {
  const dispatch = useDispatch();
  const { toasts } = useSelector(state => state.toast);
  const handleClose = (id) => {
    dispatch(removeToast(id));
  };
  useEffect(() => {
    const autoRemove = setTimeout(() => {
      if (toasts.length > 0) {
        dispatch(removeToast(toasts[0].id));
      }
    }, 5000);
    return () => clearTimeout(autoRemove);
  }, [toasts, dispatch]);
  return (
    <ToastContainer 
      position="top-end" 
      className="p-3"
      style={{ zIndex: 9999 }}
    >
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          onClose={() => handleClose(toast.id)}
          delay={5000}
          autohide
          bg={toast.type || 'light'}
        >
          <Toast.Header>
            <strong className="me-auto">
              {toast.type === 'success' ? '✅ Success' : 
               toast.type === 'error' ? '❌ Error' : 
               toast.type === 'warning' ? '⚠️ Warning' : 'ℹ️ Info'}
            </strong>
          </Toast.Header>
          <Toast.Body className={toast.type === 'dark' ? 'text-white' : ''}>
            {toast.message}
          </Toast.Body>
        </Toast>
      ))}
    </ToastContainer>
  );
};
export default ToastNotification;