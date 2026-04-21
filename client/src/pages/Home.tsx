import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

export default function Home() {
  const [, setLocation] = useLocation();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      setLocation('/dashboard');
    } else {
      setLocation('/login');
    }
  }, [isAuthenticated, setLocation]);

  return null;
}
