"use client";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const getTaskTags = (task) => {
  if (!task) return [];
  const tags = ['Python', 'AST Аналіз'];
  const titleLower = (task.title || '').toLowerCase();
  const descLower = (task.description || '').toLowerCase();

  if (titleLower.includes('масив') || titleLower.includes('список') || titleLower.includes('array') || titleLower.includes('list') || descLower.includes('масив') || descLower.includes('список')) {
    tags.push('Масиви');
  }
  if (titleLower.includes('рядок') || titleLower.includes('string') || titleLower.includes('текст') || descLower.includes('рядок') || descLower.includes('string')) {
    tags.push('Рядки');
  }
  if (titleLower.includes('пошук') || titleLower.includes('search') || descLower.includes('пошук') || descLower.includes('знайти')) {
    tags.push('Пошук');
  }
  if (titleLower.includes('сортув') || titleLower.includes('sort') || descLower.includes('сортув')) {
    tags.push('Сортування');
  }
  if (titleLower.includes('дерев') || titleLower.includes('tree') || descLower.includes('дерев')) {
    tags.push('Дерева');
  }
  if (titleLower.includes('граф') || titleLower.includes('graph') || descLower.includes('граф')) {
    tags.push('Графи');
  }
  if (titleLower.includes('рекур') || titleLower.includes('recur') || descLower.includes('рекур')) {
    tags.push('Рекурсія');
  }
  
  if (tags.length <= 2) {
    tags.push('Алгоритми');
    tags.push('Базовий синтаксис');
  }
  
  return tags;
};

function IDEContent() {
  const searchParams = useSearchParams();
  const taskId = searchParams.get('taskId');
  
  const [task, setTask] = useState(null);
  const [code, setCode] = useState("def solve():\n    pass");
  const [systemLogs, setSystemLogs] = useState([
    { text: "> Запуск контейнера Sandbox... ОК", color: 'var(--accent-success)' },
    { text: "> Очікування коду на перевірку...", color: 'var(--text-main)' }
  ]);
  const [executionLogs, setExecutionLogs] = useState([
    { text: "# Тут з'явиться результат виконання вашої програми", color: 'var(--text-secondary)' }
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSolved, setIsSolved] = useState(false);
  const [leftTab, setLeftTab] = useState('description');
  const [taskSubmissions, setTaskSubmissions] = useState([]);
  const [selectedSubCode, setSelectedSubCode] = useState(null);
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (taskId) {
      fetchTaskDetails();
      if (user) {
        checkIfSolved();
        fetchSubmissionsList();
      }
    }
  }, [taskId, user]);

  const checkIfSolved = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:3001/users/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        const hasSuccess = (data.submissions || []).some(s => s.taskId === taskId && s.status === 'SUCCESS');
        setIsSolved(hasSuccess);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSubmissionsList = async () => {
    if (!user) return;
    try {
      const res = await fetch(`http://127.0.0.1:3001/users/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        const filtered = (data.submissions || [])
          .filter(s => s.taskId === taskId)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setTaskSubmissions(filtered);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTaskDetails = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:3001/tasks/${taskId}`);
      if (res.ok) {
        const data = await res.json();
        setTask(data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async () => {
    if (!user || !taskId) return;
    setIsSubmitting(true);
    setSystemLogs(prev => [...prev, { text: "> Відправка коду на аналіз AST...", color: 'var(--accent-primary)' }]);
    setExecutionLogs([{ text: "# Виконання...", color: 'var(--accent-warning)' }]);

    try {
      const response = await fetch('http://127.0.0.1:3001/submissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          studentId: user.id,
          taskId: taskId,
          code: code
        })
      });

      const data = await response.json();
      if (response.ok) {
        fetchSubmissionsList();
        if (data.status === 'SUCCESS') {
          setIsSolved(true);
        }
        setSystemLogs(prev => [
          ...prev,
          { text: `> Аналіз завершено. Статус: ${data.status}`, color: 'var(--accent-success)' },
          { text: `> Отримано AST сигнатуру: ${data.astTree ? 'Успішно' : 'Помилка'}`, color: 'var(--text-bright)' },
        ]);

        if (data.execution) {
          const logs = [];
          if (data.execution.test_cases && data.execution.test_cases.length > 0) {
            data.execution.test_cases.forEach((tc, idx) => {
              if (tc.passed) {
                logs.push({ 
                  text: `✓ Тест #${idx + 1}: Пройдено. Вхідні дані: ${tc.input || "порожньо"}`, 
                  color: 'var(--accent-success)' 
                });
              } else {
                logs.push({ 
                  text: `✗ Тест #${idx + 1}: ПРОВАЛЕНО.`, 
                  color: 'var(--accent-danger)' 
                });
                logs.push({ 
                  text: `   Вхідні дані:      ${tc.input || "порожньо"}`, 
                  color: 'var(--text-secondary)' 
                });
                logs.push({ 
                  text: `   Очікувалося:      ${tc.expected}`, 
                  color: 'var(--accent-warning)' 
                });
                logs.push({ 
                  text: `   Отримано (print): ${tc.actual || "(нічого)"}`, 
                  color: 'var(--accent-danger)' 
                });
                if (tc.error) {
                  logs.push({ 
                    text: `   Помилка виконання: ${tc.error}`, 
                    color: 'var(--accent-danger)' 
                  });
                }
              }
            });
          } else {
            if (data.execution.stdout) {
              logs.push({ text: data.execution.stdout, color: 'var(--text-bright)' });
            }
            if (data.execution.error) {
              logs.push({ text: `Помилка: ${data.execution.error}`, color: 'var(--accent-danger)' });
            }
          }
          setExecutionLogs(logs.length > 0 ? logs : [{ text: "# Програма завершилась без виводу", color: 'var(--text-secondary)' }]);
        }

        if (data.smartHint) {
          setSystemLogs(prev => [
            ...prev,
            { text: `> [SMART HINT]: ${data.smartHint}`, color: 'var(--accent-warning)' },
          ]);
        } else {
          setSystemLogs(prev => [
            ...prev,
            { text: `> Нова структура коду зафіксована.`, color: 'var(--text-main)' }
          ]);
        }
      } else {
        setSystemLogs(prev => [...prev, { text: `> Помилка: ${data.message || 'Не вдалося отримати відповідь'}`, color: 'var(--accent-danger)' }]);
      }
    } catch (error) {
      setSystemLogs(prev => [...prev, { text: `> Помилка мережі.`, color: 'var(--accent-danger)' }]);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGetHint = async () => {
    if (!user || !taskId) return;
    setSystemLogs(prev => [...prev, { text: "> Пошук розумної підказки...", color: 'var(--accent-purple)' }]);

    try {
      const response = await fetch('http://127.0.0.1:3001/submissions/hint', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          studentId: user.id,
          taskId: taskId,
          code: code
        })
      });

      const data = await response.json();
      if (response.ok) {
        setSystemLogs(prev => [
          ...prev,
          { text: `> [ПОРАДА]: ${data.hint}`, color: 'var(--accent-warning)' }
        ]);
      }
    } catch (error) {
      setSystemLogs(prev => [...prev, { text: "> Не вдалося отримати підказку.", color: 'var(--accent-danger)' }]);
    }
  };

  return (
    <main className="d-flex" style={{ height: 'calc(100vh - 72px)', padding: '16px', gap: '16px', overflow: 'hidden' }}>
      <div className="panel" style={{ flex: '0 0 350px', maxWidth: '400px', height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div className="panel-header d-flex justify-content-between align-items-center" style={{ borderBottom: '1px solid var(--border-color)', padding: 0 }}>
          <div className="d-flex" style={{ height: '40px' }}>
            <button 
              className="px-4 border-0 bg-transparent fw-semibold transition-all"
              style={{ 
                fontSize: '0.85rem', 
                height: '100%', 
                color: leftTab === 'description' ? 'var(--accent-primary)' : 'var(--text-main)', 
                borderBottom: leftTab === 'description' ? '2px solid var(--accent-primary)' : '2px solid transparent',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
              onClick={() => setLeftTab('description')}
            >
              <i className="bi bi-file-earmark-text"></i> Умова
            </button>
            <button 
              className="px-4 border-0 bg-transparent fw-semibold transition-all"
              style={{ 
                fontSize: '0.85rem', 
                height: '100%', 
                color: leftTab === 'submissions' ? 'var(--accent-primary)' : 'var(--text-main)', 
                borderBottom: leftTab === 'submissions' ? '2px solid var(--accent-primary)' : '2px solid transparent',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
              onClick={() => { setLeftTab('submissions'); fetchSubmissionsList(); }}
            >
              <i className="bi bi-clock-history"></i> Рішення
            </button>
          </div>
        </div>
        
        <div className="panel-body d-flex flex-column gap-3 overflow-auto flex-grow-1">
          {leftTab === 'description' ? (
            task ? (
              <div className="d-flex flex-column gap-3">
                <h5 className="text-bright fw-bold mb-0">{task.title}</h5>
                <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                  <span className={`badge rounded-pill px-2.5 py-1 ${task.difficulty === 'EASY' ? 'bg-success text-success bg-opacity-10' : task.difficulty === 'MEDIUM' ? 'bg-warning text-warning bg-opacity-10' : 'bg-danger text-danger bg-opacity-10'}`} style={{ fontSize: '0.68rem', border: '1px solid currentColor' }}>
                    {task.difficulty}
                  </span>
                  {isSolved && (
                    <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-2.5 py-1 fw-bold" style={{ fontSize: '0.68rem', border: '1px solid currentColor' }}>
                      <i className="bi bi-check-circle-fill me-1"></i> Вирішено
                    </span>
                  )}
                </div>

                <p style={{ color: 'var(--text-bright)', lineHeight: '1.6', fontSize: '0.95rem' }} className="mb-0">
                  {task.description}
                </p>
                
                <div className="d-flex flex-wrap gap-2 mt-1 mb-1">
                  {getTaskTags(task).map((tag, idx) => (
                    <span 
                      key={idx} 
                      className="badge bg-secondary bg-opacity-10 rounded-pill px-2.5 py-1"
                      style={{ 
                        fontSize: '0.7rem', 
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                        color: 'var(--text-main)',
                        fontWeight: '500',
                        letterSpacing: '0.2px'
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="p-3 code-font" style={{ backgroundColor: 'var(--bg-hover)', borderRadius: '12px', fontSize: '0.8rem', border: '1px solid var(--border-color)' }}>
                  <div>
                    <strong style={{ color: 'var(--text-bright)' }}>Стек:</strong><br />
                    <span style={{ color: 'var(--accent-success)' }}>Python 3.10 + AST Analysis</span>
                  </div>
                </div>

                {task.testCases && task.testCases.filter(tc => !tc.isHidden).length > 0 && (
                  <div className="d-flex flex-column gap-2 mt-1">
                    <strong style={{ color: 'var(--text-bright)', fontSize: '0.85rem' }}>Тестові приклади:</strong>
                    {task.testCases.filter(tc => !tc.isHidden).map((tc, idx) => (
                      <div key={tc.id || idx} className="p-3 code-font" style={{ backgroundColor: 'var(--bg-hover)', borderRadius: '12px', fontSize: '0.8rem', border: '1px solid var(--border-color)' }}>
                        <div className="fw-bold mb-2 text-bright" style={{ fontSize: '0.75rem' }}>Приклад {idx + 1}:</div>
                        {tc.inputData && (
                          <div className="mb-2">
                            <span className="text-secondary small d-block">Вхідні дані (stdin):</span>
                            <pre className="bg-black bg-opacity-30 p-2 rounded border border-secondary border-opacity-20 text-bright mb-0 code-font mt-1" style={{ fontSize: '0.75rem', whiteSpace: 'pre-wrap' }}>
                              {tc.inputData}
                            </pre>
                          </div>
                        )}
                        <div>
                          <span className="text-secondary small d-block">Очікуваний результат (stdout):</span>
                          <pre className="bg-black bg-opacity-30 p-2 rounded border border-secondary border-opacity-20 text-primary fw-bold mb-0 code-font mt-1" style={{ fontSize: '0.75rem', whiteSpace: 'pre-wrap' }}>
                            {tc.expectedOutput}
                          </pre>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status"></div>
              </div>
            )
          ) : (
            /* Submissions List & Viewer Tab */
            selectedSubCode ? (
              <div className="d-flex flex-column gap-3 h-100">
                <button 
                  className="btn btn-sm btn-outline-secondary rounded-pill w-fit d-flex align-items-center gap-1.5 px-3 py-1.5"
                  style={{ fontSize: '0.78rem', width: 'fit-content' }}
                  onClick={() => setSelectedSubCode(null)}
                >
                  <i className="bi bi-chevron-left"></i> Назад до списку
                </button>
                <div className="d-flex flex-column flex-grow-1" style={{ minHeight: 0 }}>
                  <h6 className="text-bright fw-bold mb-2 small">
                    Код спроби від {new Date(selectedSubCode.createdAt).toLocaleDateString()}:
                  </h6>
                  <pre className="p-3 rounded-3 code-font flex-grow-1 overflow-auto" style={{ backgroundColor: 'var(--bg-main)', border: '1px solid var(--border-color)', color: 'var(--text-bright)', fontSize: '0.78rem', minHeight: '150px' }}>
                    {selectedSubCode.code}
                  </pre>
                  <button 
                    className="btn btn-primary btn-sm rounded-pill w-100 py-2 fw-bold mt-3 shadow-sm d-flex align-items-center justify-content-center gap-1.5"
                    onClick={() => {
                      setCode(selectedSubCode.code);
                      setSelectedSubCode(null);
                      setLeftTab('description');
                      setSystemLogs(prev => [...prev, { text: "> Завантажено код з вашого попереднього рішення.", color: 'var(--accent-success)' }]);
                    }}
                  >
                    <i className="bi bi-arrow-repeat"></i> Відновити цей код у редактор
                  </button>
                </div>
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                <h6 className="text-bright fw-bold mb-2 small">Ваші попередні рішення:</h6>
                {taskSubmissions.map((sub, index) => (
                  <div 
                    key={sub.id} 
                    className="p-3 border rounded-3 d-flex justify-content-between align-items-center transition-all"
                    style={{ 
                      cursor: 'pointer',
                      backgroundColor: 'rgba(255, 255, 255, 0.02)',
                      borderColor: 'rgba(255, 255, 255, 0.05)'
                    }}
                    onClick={() => setSelectedSubCode(sub)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.05)';
                    }}
                  >
                    <div>
                      <div className="fw-semibold text-bright" style={{ fontSize: '0.85rem' }}>
                        Спроба #{taskSubmissions.length - index}
                      </div>
                      <div className="text-secondary small mt-0.5" style={{ fontSize: '0.72rem' }}>
                        {new Date(sub.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <span className={`badge rounded-pill px-2.5 py-1 ${sub.status === 'SUCCESS' ? 'bg-success text-success bg-opacity-10' : 'bg-danger text-danger bg-opacity-10'}`} style={{ fontSize: '0.65rem', border: '1px solid currentColor' }}>
                      {sub.status}
                    </span>
                  </div>
                ))}
                {taskSubmissions.length === 0 && (
                  <div className="text-center py-5 text-secondary">
                    <i className="bi bi-clock-history fs-2 mb-2 d-block opacity-50"></i>
                    Ви ще не надсилали рішень для цієї задачі.
                  </div>
                )}
              </div>
            )
          )}
          
          {leftTab === 'description' && (
            <div className="mt-auto">
              <hr style={{ borderColor: 'var(--border-color)', opacity: 0.2 }} />
              <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>Система аналізує ваш код на основі бази знань викладача.</p>
              <button 
                className="btn btn-hint w-100 py-2 d-flex align-items-center justify-content-center gap-2 rounded-pill shadow-sm"
                onClick={handleGetHint}
                disabled={isSubmitting}
              >
                <i className="bi bi-lightbulb-fill"></i> Отримати підказку
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="d-flex flex-column flex-grow-1" style={{ gap: '16px', minWidth: 0, height: '100%' }}>
        <div className="panel" style={{ flex: '500 1 0%', minHeight: 0 }}>
          <div className="panel-header">
            <span>Редактор коду</span>
            <div className="d-flex gap-2">
              <button 
                className="btn btn-sm btn-ide px-3 rounded-pill" 
                style={{ backgroundColor: 'var(--bg-hover)', color: 'var(--text-bright)', border: '1px solid var(--border-color)' }}
                onClick={() => setCode("def solve():\n    pass")}
              >
                Скинути
              </button>
              <button 
                className="btn btn-sm btn-primary rounded-pill px-4 fw-bold shadow-sm d-flex align-items-center gap-2"
                onClick={handleSubmit}
                disabled={isSubmitting || !taskId}
              >
                {isSubmitting ? (
                  <span className="spinner-border spinner-border-sm" role="status"></span>
                ) : (
                  <span>▶ Запустити</span>
                )}
              </button>
            </div>
          </div>
          <div className="panel-body p-0 position-relative" style={{ minHeight: 0 }}>
            <textarea 
              className="code-font w-100 h-100 p-3" 
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck="false"
              style={{ 
                backgroundColor: 'transparent', 
                color: 'var(--accent-primary)', 
                border: 'none', 
                resize: 'none', 
                outline: 'none', 
                lineHeight: '1.5',
                fontSize: '0.95rem'
              }} 
            />
          </div>
        </div>

        <div className="d-flex gap-3" style={{ flex: '280 1 0%', minHeight: 0 }}>
          <div className="panel" style={{ flex: '1 1 0%', minWidth: 0, minHeight: 0, height: '100%' }}>
            <div className="panel-header">
              <span style={{ fontSize: '0.8rem' }}>Системний журнал (AST)</span>
            </div>
            <div className="panel-body code-font overflow-auto" style={{ fontSize: '0.75rem', lineHeight: '1.4' }}>
              {systemLogs.map((line, index) => (
                <div key={index} style={{ color: line.color, marginBottom: '4px', whiteSpace: 'pre-wrap' }}>{line.text}</div>
              ))}
            </div>
          </div>

          <div className="panel" style={{ flex: '2 1 0%', minWidth: 0, minHeight: 0, height: '100%' }}>
            <div className="panel-header">
              <span style={{ fontSize: '0.8rem' }}>Виконання програми (Output)</span>
            </div>
            <div className="panel-body code-font overflow-auto" style={{ fontSize: '0.75rem', lineHeight: '1.4', backgroundColor: '#0a0a0a' }}>
              {executionLogs.map((line, index) => (
                <div key={index} style={{ color: line.color, marginBottom: '2px', whiteSpace: 'pre-wrap' }}>{line.text}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function IDEPage() {
  return (
    <Suspense fallback={<div className="container py-5 text-center text-secondary">Підготовка середовища...</div>}>
      <IDEContent />
    </Suspense>
  );
}
