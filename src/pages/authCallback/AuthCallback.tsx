import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const AuthCallback = () => {
  const navigate = useNavigate();
  const { refetchUser } = useAuth();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    if (!token) {
      navigate('/');
      return;
    }

    const exchange = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/exchange`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });

        if (!res.ok) throw new Error('Troca de token falhou');

        const { sessionId } = await res.json();
        sessionStorage.setItem('sid', sessionId);     
        await refetchUser();

        window.history.replaceState({}, '', '/auth/callback');
        navigate('/home');
      } catch (error: any) {
        navigate('/?error=auth_failed');
      }
    };

    exchange();
  }, [navigate]);

  return (
    <div style={{ padding: 20, fontFamily: 'monospace', fontSize: 12 }}>
      <p>Autenticando...</p>
    </div>
  );
};

export default AuthCallback;