import { useSelector } from 'react-redux';
import { selectAuthReady, selectUser } from '../store/slices/authSlice';
import { selectPlayer } from '../store/slices/playerSlice';

export const useAuth = () => {
  const user = useSelector(selectUser);
  const ready = useSelector(selectAuthReady);
  const player = useSelector(selectPlayer);
  return { user, ready, player, isAuthenticated: Boolean(user) };
};
