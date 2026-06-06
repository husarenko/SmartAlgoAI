"use client";
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('STUDENT');
  const [error, setError] = useState('');
  const { register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await register(email, password, role);
    if (!result.success) {
      setError(result.message || 'Помилка реєстрації');
    }
  };

  return (
    <div className="container d-flex align-items-center justify-content-center" style={{ minHeight: 'calc(100vh - 60px)' }}>
      <div className="card bg-dark border-secondary p-5" style={{ maxWidth: '450px', width: '100%', borderRadius: '20px' }}>
        <div className="text-center mb-5">
          <h2 className="fw-bold text-bright">Реєстрація <i className="bi bi-rocket-takeoff text-primary"></i></h2>
          <p className="text-secondary">Приєднуйтесь до SmartAlgo AI</p>
        </div>

        {error && <div className="alert alert-danger py-2 small mb-4">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="form-label text-secondary small">Ви хто?</label>
            <div className="d-flex gap-2">
              <button 
                type="button" 
                className={`btn btn-sm flex-grow-1 rounded-pill ${role === 'STUDENT' ? 'btn-primary' : 'btn-outline-secondary'}`}
                onClick={() => setRole('STUDENT')}
              >
                Студент
              </button>
              <button 
                type="button" 
                className={`btn btn-sm flex-grow-1 rounded-pill ${role === 'TEACHER' ? 'btn-primary' : 'btn-outline-secondary'}`}
                onClick={() => setRole('TEACHER')}
              >
                Викладач
              </button>
            </div>
          </div>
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
            <label className="form-label text-secondary small">Пароль (мін. 6 символів)</label>
            <input 
              type="password" 
              className="form-control bg-transparent border-secondary text-light p-3" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          <button type="submit" className="btn btn-primary w-100 p-3 rounded-pill fw-bold mb-4">Створити акаунт</button>
        </form>

        <div className="text-center">
          <p className="text-secondary small">Вже є акаунт? <Link href="/login" className="text-primary text-decoration-none fw-bold">Увійти</Link></p>
        </div>
      </div>
    </div>
  );
}
