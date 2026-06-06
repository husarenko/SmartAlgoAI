"use client";
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(email, password);
    if (!result.success) {
      setError(result.message || 'Помилка входу');
    }
  };

  return (
    <div className="container d-flex align-items-center justify-content-center" style={{ minHeight: 'calc(100vh - 60px)' }}>
      <div className="card bg-dark border-secondary p-5" style={{ maxWidth: '450px', width: '100%', borderRadius: '20px' }}>
        <div className="text-center mb-5">
          <h2 className="fw-bold text-bright">З поверненням! <i className="bi bi-emoji-smile text-primary"></i></h2>
          <p className="text-secondary">Увійдіть, щоб продовжити навчання</p>
        </div>

        {error && <div className="alert alert-danger py-2 small mb-4">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="form-label text-secondary small">Email</label>
            <input 
              type="email" 
              className="form-control bg-transparent border-secondary text-light p-3" 
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <label className="form-label text-secondary small">Пароль</label>
            <input 
              type="password" 
              className="form-control bg-transparent border-secondary text-light p-3" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary w-100 p-3 rounded-pill fw-bold mb-4">Увійти</button>
        </form>

        <div className="text-center">
          <p className="text-secondary small">Немає акаунту? <Link href="/register" className="text-primary text-decoration-none fw-bold">Зареєструватися</Link></p>
        </div>
      </div>
    </div>
  );
}
