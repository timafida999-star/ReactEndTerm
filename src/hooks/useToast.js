import { useCallback, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { pushToast } from '../store/slices/toastSlice';

export const useToast = () => {
  const dispatch = useDispatch();
  const notify = useCallback((type, title, message) => dispatch(pushToast({ type, title, message })), [dispatch]);
  return useMemo(
    () => ({
      success: (title, message) => notify('success', title, message),
      error: (title, message) => notify('error', title, message),
      info: (title, message) => notify('info', title, message)
    }),
    [notify]
  );
};
