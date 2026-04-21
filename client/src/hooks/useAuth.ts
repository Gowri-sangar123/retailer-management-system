import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { setLoading, setError, loginSuccess, signupSuccess, logout } from '@/store/slices/authSlice';
import { User } from '@/types';
import { simulateApiDelay } from '@/lib/dummyData';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const auth = useSelector((state: RootState) => state.auth);

  const login = async (email: string, password: string) => {
    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      await simulateApiDelay(800);

      // Mock validation
      if (!email || !password) {
        throw new Error('Email and password are required');
      }

      const mockUser: User = {
        id: '1',
        name: 'John Retailer',
        email,
        businessName: 'My Retail Store',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockToken = 'mock-jwt-token-' + Date.now();

      dispatch(loginSuccess({ user: mockUser, token: mockToken }));
      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
    } finally {
      dispatch(setLoading(false));
    }
  };

  const signup = async (name: string, email: string, password: string, businessName: string) => {
    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      await simulateApiDelay(1000);

      // Mock validation
      if (!name || !email || !password || !businessName) {
        throw new Error('All fields are required');
      }

      const mockUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        name,
        email,
        businessName,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockToken = 'mock-jwt-token-' + Date.now();

      dispatch(signupSuccess({ user: mockUser, token: mockToken }));
      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Signup failed';
      dispatch(setError(errorMessage));
      return { success: false, error: errorMessage };
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleLogout = () => {
    dispatch(logout());
  };

  return {
    user: auth.user,
    token: auth.token,
    loading: auth.loading,
    error: auth.error,
    isAuthenticated: auth.isAuthenticated,
    login,
    signup,
    logout: handleLogout,
  };
};
