"use client";
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useState, useEffect } from 'react';

export default function NavLinks() {
  const { user, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const closeDropdown = () => setIsDropdownOpen(false);
    if (isDropdownOpen) {
      window.addEventListener('click', closeDropdown);
    }
    return () => window.removeEventListener('click', closeDropdown);
  }, [isDropdownOpen]);

  return (
    <div className="d-flex align-items-center justify-content-between flex-grow-1 ms-4">
      <div className="d-flex align-items-center gap-2">
        <Link href="/" className="nav-link-custom">Завдання</Link>
        <Link href="/leaderboard" className="nav-link-custom">Рейтинг</Link>
        {user?.role === 'TEACHER' && (
          <Link href="/teacher" className="nav-link-custom" style={{ color: 'var(--accent-warning)', fontWeight: '600' }}>Панель Викладача</Link>
        )}
      </div>

      <div className="d-flex align-items-center gap-3">
        {user ? (
          <div className="position-relative" onClick={(e) => e.stopPropagation()}>
            <div 
              className="d-flex align-items-center gap-3" 
              style={{ cursor: 'pointer' }}
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <div className="d-flex flex-column align-items-end d-none d-sm-flex" style={{ lineHeight: '1.2' }}>
                <span className="small fw-bold text-bright">{user.email.split('@')[0]}</span>
                <span className="text-primary" style={{ fontSize: '0.75rem' }}>
                  {user.role === 'STUDENT' ? `Lvl ${user.level}` : 'Викладач'}
                </span>
              </div>
              
              <div style={{ 
                width: '40px', height: '40px', borderRadius: '20px', 
                background: user.avatar?.startsWith('emoji:') ? 'linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))' : 'var(--accent-primary)',
                border: user.avatar?.startsWith('emoji:') ? '1px solid rgba(255, 255, 255, 0.1)' : 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center', 
                color: user.avatar?.startsWith('emoji:') ? 'inherit' : '#1a1a1a', 
                fontWeight: 'bold', fontSize: user.avatar?.startsWith('emoji:') ? '1.3rem' : '1.1rem',
                boxShadow: '0 0 10px rgba(255, 161, 22, 0.2)',
                overflow: 'hidden'
              }}>
                {user.avatar?.startsWith('emoji:') ? (
                  user.avatar.substring(6)
                ) : user.avatar?.startsWith('/uploads/') ? (
                  <img src={`http://127.0.0.1:3001${user.avatar}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  user.email[0].toUpperCase()
                )}
              </div>
            </div>

            {isDropdownOpen && (
              <div className="position-absolute end-0 mt-2 bg-dark border border-secondary shadow-lg py-2" style={{ 
                width: '180px', borderRadius: '12px', zIndex: 2000,
                background: 'var(--bg-panel)'
              }}>
                <Link href="/profile" className="dropdown-item py-2 px-3 text-bright" onClick={() => setIsDropdownOpen(false)}>
                  <i className="bi bi-person me-2"></i> Мій профіль
                </Link>
                {user.role === 'TEACHER' && (
                  <Link href="/teacher" className="dropdown-item py-2 px-3 text-bright" onClick={() => setIsDropdownOpen(false)}>
                    <i className="bi bi-sliders me-2"></i> Панель викладача
                  </Link>
                )}
                <div className="dropdown-divider border-secondary opacity-25"></div>
                <button 
                  onClick={() => { logout(); setIsDropdownOpen(false); }} 
                  className="dropdown-item py-2 px-3 text-danger fw-bold"
                >
                  <i className="bi bi-box-arrow-right me-2"></i> Вийти
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="d-flex gap-2">
            <Link href="/login" className="nav-link-custom">Вхід</Link>
            <Link href="/register" className="btn btn-primary btn-sm rounded-pill px-4 fw-bold shadow-sm">Реєстрація</Link>
          </div>
        )}
      </div>
    </div>
  );
}
