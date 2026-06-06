"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch('http://127.0.0.1:3001/tasks');
      const data = await res.json();
      setTasks(data);
    } catch (error) {
      console.error("Помилка завантаження завдань", error);
    }
    setLoading(false);
  };

  if (loading) return <div className="container py-5 text-center text-secondary">Завантаження завдань...</div>;

  return (
    <div className="container py-5">
      <div className="row mb-5">
        <div className="col-12">
          <h1 className="fw-bold mb-2 text-bright">Алгоритмічні завдання</h1>
          <p className="text-secondary opacity-75 fs-5">Обирай задачу та прокачуй свої навички алгоритмічного мислення.</p>
        </div>
      </div>

      <div className="row g-4">
        {tasks.map((task) => (
          <div key={task.id} className="col-md-6 col-lg-4">
            <div className="card h-100 bg-dark border-secondary hover-border-primary transition-all shadow-sm" style={{ borderRadius: '24px', overflow: 'hidden' }}>
              <div className="card-body p-4 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <span className={`badge rounded-pill px-3 py-2 ${
                    task.difficulty === 'EASY' ? 'bg-success text-white' :
                    task.difficulty === 'MEDIUM' ? 'bg-warning text-dark' :
                    'bg-danger text-white'
                  }`} style={{ fontSize: '0.7rem', fontWeight: 'bold', letterSpacing: '0.5px' }}>
                    {task.difficulty}
                  </span>
                  <span className="text-primary small fw-bold" style={{ letterSpacing: '0.5px' }}>
                    {task.difficulty === 'EASY' ? '+100 XP' : task.difficulty === 'MEDIUM' ? '+250 XP' : '+500 XP'}
                  </span>
                </div>
                
                <h4 className="card-title fw-bold mb-3 text-bright" style={{ color: 'var(--text-bright)' }}>{task.title}</h4>
                <p className="card-text text-secondary-custom mb-4 flex-grow-1" style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>
                  {task.description.length > 120 ? task.description.substring(0, 120) + '...' : task.description}
                </p>
                
                <div className="mt-auto pt-4 d-flex align-items-center justify-content-between border-top border-secondary border-opacity-25">
                  <span className="text-secondary small opacity-50 fw-medium">
                     🐍 Python
                  </span>
                  
                  <Link href={`/?taskId=${task.id}`} className="btn btn-primary btn-sm rounded-pill px-4 fw-bold">
                    Почати
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
        {tasks.length === 0 && (
          <div className="col-12 text-center py-5">
            <div className="fs-1 mb-3">📦</div>
            <h5 className="text-secondary">Завдань поки немає. Поверніться пізніше!</h5>
          </div>
        )}
      </div>
    </div>
  );
}
