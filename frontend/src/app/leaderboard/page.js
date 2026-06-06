"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function LeaderboardPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuth();

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch('http://127.0.0.1:3001/users');
      const data = await res.json();
      setUsers(data.filter(u => u.role === 'STUDENT'));
    } catch (error) {
      console.error("Помилка завантаження рейтингу", error);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
        <div className="text-secondary mt-2">Завантаження рейтингу...</div>
      </div>
    );
  }

  return (
    <div className="container py-5" style={{ maxWidth: '960px' }}>
      <div className="text-center mb-5">
        <h1 className="fw-bold text-bright display-5 mb-2">Рейтинг студентів <i className="bi bi-trophy text-warning"></i></h1>
        <p className="text-secondary">Найкращі алгоритмісти SmartAlgo AI за кількістю досвіду</p>
      </div>

      <div className="card bg-dark border-secondary rounded-4 overflow-hidden shadow-lg">
        <div className="table-responsive">
          <table className="table table-dark table-hover mb-0 align-middle">
            <thead>
              <tr>
                <th className="ps-4" style={{ width: '80px' }}>Ранг</th>
                <th>Студент</th>
                <th className="text-center" style={{ width: '120px' }}>Рівень</th>
                <th className="text-end pe-4" style={{ width: '260px' }}>Досвід (XP)</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, index) => (
                <tr key={u.id} className={u.id === currentUser?.id ? 'bg-primary bg-opacity-10' : ''} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <td className="ps-4 py-3 fw-bold text-secondary">
                    {index + 1}
                  </td>
                  <td className="py-3">
                    <div className="d-flex align-items-center gap-3">
                      <div style={{ 
                        width: '32px', height: '32px', borderRadius: '16px', 
                        background: u.avatar?.startsWith('emoji:') ? 'linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))' : 'var(--bg-hover)',
                        border: '1px solid var(--border-color)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', 
                        fontSize: u.avatar?.startsWith('emoji:') ? '1.1rem' : '0.8rem', 
                        fontWeight: 'bold',
                        overflow: 'hidden'
                      }}>
                        {u.avatar?.startsWith('emoji:') ? (
                          u.avatar.substring(6)
                        ) : u.avatar?.startsWith('/uploads/') ? (
                          <img src={`http://127.0.0.1:3001${u.avatar}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          u.email[0].toUpperCase()
                        )}
                      </div>
                      <div>
                        <div className="text-bright fw-bold">{u.email.split('@')[0]}</div>
                        {u.id === currentUser?.id && <span className="badge bg-primary rounded-pill px-2 py-0.5" style={{ fontSize: '0.65rem' }}>Ви</span>}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 text-center">
                    <span className="badge bg-secondary bg-opacity-25 text-primary rounded-pill px-3">Lvl {u.level}</span>
                  </td>
                  <td className="py-3 text-end pe-4">
                    <div className="d-inline-block text-start" style={{ width: '180px' }}>
                      <div className="d-flex justify-content-between small mb-1">
                        <span className="text-secondary" style={{ fontSize: '0.7rem' }}>{u.xp % 1000} / 1000 XP</span>
                        <span className="text-bright fw-bold">{u.xp.toLocaleString()}</span>
                      </div>
                      <div className="progress" style={{ height: '5px', borderRadius: '2.5px' }}>
                        <div 
                          className="progress-bar" 
                          role="progressbar" 
                          style={{ width: `${(u.xp % 1000) / 10}%`, transition: 'width 1s ease-in-out' }}
                        ></div>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center py-5 text-secondary">
                    Рейтинг порожній.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
