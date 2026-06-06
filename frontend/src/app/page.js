"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function Home() {
  const [tasks, setTasks] = useState([]);
  const [solvedTaskIds, setSolvedTaskIds] = useState(new Set());
  const [loadingTasks, setLoadingTasks] = useState(true);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // Фільтри та пошук
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user) {
      Promise.all([fetchTasks(), fetchUserSubmissions()]).finally(() => {
        setLoadingTasks(false);
      });
    }
  }, [user, authLoading, router]);

  const fetchTasks = async () => {
    try {
      const res = await fetch('http://127.0.0.1:3001/tasks');
      const data = await res.json();
      setTasks(data || []);
    } catch (error) {
      console.error("Помилка завантаження завдань", error);
    }
  };

  const fetchUserSubmissions = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:3001/users/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        const successSubmissions = (data.submissions || []).filter(s => s.status === 'SUCCESS');
        const solvedIds = new Set(successSubmissions.map(s => s.taskId));
        setSolvedTaskIds(solvedIds);
      }
    } catch (error) {
      console.error("Не вдалося завантажити спроби користувача", error);
    }
  };

  if (authLoading || loadingTasks) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary mb-3" role="status"></div>
        <div className="text-secondary">Завантаження платформи...</div>
      </div>
    );
  }

  // Обробка пошуку та фільтрації
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      task.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDifficulty = difficultyFilter === 'ALL' || task.difficulty === difficultyFilter;
    
    const isSolved = solvedTaskIds.has(task.id);
    const matchesStatus = 
      statusFilter === 'ALL' || 
      (statusFilter === 'SOLVED' && isSolved) || 
      (statusFilter === 'UNSOLVED' && !isSolved);

    return matchesSearch && matchesDifficulty && matchesStatus;
  });

  return (
    <div className="container py-5">
      {/* Шапка */}
      <div className="row mb-4 align-items-center">
        <div className="col-md-8">
          <div className="d-flex align-items-center gap-3 mb-2">
            <h1 className="fw-bold mb-0 text-bright">Алгоритмічні завдання</h1>
            <span className="badge bg-secondary bg-opacity-25 text-secondary rounded-pill px-3">{tasks.length} доступно</span>
          </div>
          <p className="text-secondary opacity-75 mb-0">Шукай завдання, пиши код на Python та покращуй свій рівень.</p>
        </div>
      </div>

      {/* Шукач та Фільтри */}
      <div className="card bg-dark border-secondary p-4 mb-4 rounded-4 shadow-sm">
        <div className="row g-3">
          <div className="col-lg-6">
            <div className="unified-search-box">
              <span className="text-secondary me-2 select-none" style={{ fontSize: '0.9rem' }}><i className="bi bi-search"></i></span>
              <input 
                type="text" 
                placeholder="Пошук завдань за назвою чи описом..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button 
                  className="btn btn-link text-secondary p-0 ms-2 text-decoration-none"
                  style={{ fontSize: '0.85rem' }}
                  onClick={() => setSearchQuery('')}
                >
                  ✕
                </button>
              )}
            </div>
          </div>
          
          <div className="col-md-6 col-lg-3">
            <select 
              className="form-select bg-dark border-secondary text-bright"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
            >
              <option value="ALL">Всі складності</option>
              <option value="EASY">Легкі (EASY)</option>
              <option value="MEDIUM">Середні (MEDIUM)</option>
              <option value="HARD">Складні (HARD)</option>
            </select>
          </div>

          <div className="col-md-6 col-lg-3">
            <select 
              className="form-select bg-dark border-secondary text-bright"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">Всі статуси</option>
              <option value="SOLVED">Вирішені</option>
              <option value="UNSOLVED">Невирішені</option>
            </select>
          </div>
        </div>
      </div>

      {/* Список завдань (замість плиток) */}
      <div className="card bg-dark border-secondary rounded-4 overflow-hidden shadow-lg">
        <div className="table-responsive">
          <table className="table table-dark table-hover mb-0 align-middle">
            <thead style={{ borderBottom: '1px solid var(--border-color)' }}>
              <tr>
                <th style={{ width: '80px', padding: '16px 20px', color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Статус</th>
                <th style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Назва та опис завдання</th>
                <th style={{ width: '130px', padding: '16px 20px', color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>Складність</th>
                <th style={{ width: '130px', padding: '16px 20px', color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>Досвід</th>
                <th style={{ width: '150px', padding: '16px 20px', color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'end' }}>Дія</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.map((task) => {
                const isSolved = solvedTaskIds.has(task.id);
                return (
                  <tr key={task.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    {/* Статус */}
                    <td style={{ padding: '20px' }}>
                      {isSolved ? (
                        <div className="status-indicator-solved">✓</div>
                      ) : (
                        <div className="status-indicator-unsolved">•</div>
                      )}
                    </td>

                    {/* Назва та опис */}
                    <td style={{ padding: '20px' }}>
                      <Link 
                        href={`/ide?taskId=${task.id}`} 
                        className="text-decoration-none text-bright fw-bold d-block mb-1"
                        style={{ fontSize: '1.05rem', transition: 'color 0.2s' }}
                        onMouseEnter={(e) => e.target.style.color = 'var(--accent-primary)'}
                        onMouseLeave={(e) => e.target.style.color = 'var(--text-bright)'}
                      >
                        {task.title}
                      </Link>
                      <div className="text-secondary small text-truncate" style={{ maxWidth: '600px', opacity: 0.75 }}>
                        {task.description}
                      </div>
                    </td>

                    {/* Складність */}
                    <td style={{ padding: '20px', textAlign: 'center' }}>
                      <span className={`badge rounded-pill px-3 py-2 ${
                        task.difficulty === 'EASY' ? 'bg-success text-white' :
                        task.difficulty === 'MEDIUM' ? 'bg-warning text-dark' :
                        'bg-danger text-white'
                      }`} style={{ fontSize: '0.7rem', fontWeight: 'bold' }}>
                        {task.difficulty}
                      </span>
                    </td>

                    {/* Досвід (XP) */}
                    <td style={{ padding: '20px', textAlign: 'center' }}>
                      <span className="text-primary fw-bold" style={{ fontSize: '0.95rem' }}>
                        +{task.xp ?? (task.difficulty === 'EASY' ? 100 : task.difficulty === 'MEDIUM' ? 250 : 500)} XP
                      </span>
                    </td>

                    {/* Дія */}
                    <td style={{ padding: '20px', textAlign: 'end' }}>
                      <Link 
                        href={`/ide?taskId=${task.id}`} 
                        className={`btn btn-sm rounded-pill px-4 fw-bold ${
                          isSolved ? 'btn-outline-primary' : 'btn-primary'
                        }`}
                      >
                        {isSolved ? 'Переглянути' : 'Почати'}
                      </Link>
                    </td>
                  </tr>
                );
              })}

              {filteredTasks.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-5 text-secondary">
                    <div className="fs-1 mb-2 text-secondary"><i className="bi bi-search"></i></div>
                    <h5>За вашим запитом завдань не знайдено.</h5>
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
