"use client";
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

const SearchableTaskSelect = ({ tasks, selectedValue, onChange, placeholder = "Оберіть завдання...", includeUniversal = false, includeAll = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const renderItemContent = (val) => {
    if (val === 'ALL') {
      return (
        <span className="d-flex align-items-center">
          <i className="bi bi-bullseye me-2"></i>
          Всі завдання
        </span>
      );
    }
    if (val === 'UNIVERSAL') {
      return (
        <span className="d-flex align-items-center">
          <i className="bi bi-globe me-2"></i>
          Тільки універсальні
        </span>
      );
    }
    if (val === '') {
      return (
        <span className="d-flex align-items-center">
          <i className="bi bi-globe me-2"></i>
          Універсальна підказка (для всіх)
        </span>
      );
    }
    const t = tasks.find(task => task.id === val);
    if (t) {
      return (
        <span className="d-flex align-items-center text-truncate">
          <i className="bi bi-journal-text me-2"></i>
          {t.title}
        </span>
      );
    }
    return <span className="text-secondary">{placeholder}</span>;
  };

  const filtered = tasks.filter(t => 
    t.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="position-relative w-100" ref={dropdownRef}>
      <button
        type="button"
        className="btn btn-sm btn-outline-secondary w-100 text-start text-bright d-flex justify-content-between align-items-center bg-transparent transition-all"
        style={{ 
          borderRadius: '8px', 
          padding: '0.42rem 0.75rem', 
          fontSize: '0.75rem', 
          borderColor: 'rgba(255,255,255,0.15)',
          background: 'rgba(255,255,255,0.02)'
        }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="text-truncate d-flex align-items-center" style={{ maxWidth: '85%' }}>
          {renderItemContent(selectedValue)}
        </span>
        <i className={`bi bi-chevron-${isOpen ? 'up' : 'down'} ms-2`} style={{ fontSize: '0.65rem' }}></i>
      </button>

      {isOpen && (
        <div 
          className="position-absolute w-100 bg-dark border border-secondary rounded-3 shadow-lg p-2 mt-1" 
          style={{ zIndex: 1000, maxHeight: '280px', display: 'flex', flexDirection: 'column' }}
        >
          <div className="mb-2">
            <input
              type="text"
              className="form-control form-control-sm bg-black bg-opacity-30 border-secondary text-bright"
              placeholder="🔍 Швидкий пошук завдання..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ fontSize: '0.72rem', borderRadius: '6px' }}
              autoFocus
            />
          </div>
          <div className="overflow-auto flex-grow-1" style={{ maxHeight: '200px' }}>
            {includeAll && (
              <button
                type="button"
                className={`dropdown-item text-start rounded py-1.5 px-2.5 text-xs text-bright w-100 border-0 ${selectedValue === 'ALL' ? 'bg-primary text-white' : 'bg-transparent text-secondary-hover'}`}
                style={{ fontSize: '0.72rem' }}
                onClick={() => {
                  onChange('ALL');
                  setIsOpen(false);
                  setSearchQuery('');
                }}
              >
                {renderItemContent('ALL')}
              </button>
            )}
            {includeUniversal && (
              <button
                type="button"
                className={`dropdown-item text-start rounded py-1.5 px-2.5 text-xs text-bright w-100 border-0 ${selectedValue === 'UNIVERSAL' ? 'bg-primary text-white' : 'bg-transparent text-secondary-hover'}`}
                style={{ fontSize: '0.72rem' }}
                onClick={() => {
                  onChange('UNIVERSAL');
                  setIsOpen(false);
                  setSearchQuery('');
                }}
              >
                {renderItemContent('UNIVERSAL')}
              </button>
            )}
            {!includeAll && !includeUniversal && (
              <button
                type="button"
                className={`dropdown-item text-start rounded py-1.5 px-2.5 text-xs text-bright w-100 border-0 ${selectedValue === '' ? 'bg-primary text-white' : 'bg-transparent text-secondary-hover'}`}
                style={{ fontSize: '0.72rem' }}
                onClick={() => {
                  onChange('');
                  setIsOpen(false);
                  setSearchQuery('');
                }}
              >
                {renderItemContent('')}
              </button>
            )}
            {filtered.map(t => (
              <button
                key={t.id}
                type="button"
                className={`dropdown-item text-start rounded py-1.5 px-2.5 text-xs text-bright w-100 border-0 ${selectedValue === t.id ? 'bg-primary text-white' : 'bg-transparent text-secondary-hover'}`}
                style={{ fontSize: '0.72rem' }}
                onClick={() => {
                  onChange(t.id);
                  setIsOpen(false);
                  setSearchQuery('');
                }}
              >
                {renderItemContent(t.id)}
              </button>
            ))}
            {filtered.length === 0 && (
              <div className="text-center text-secondary py-3" style={{ fontSize: '0.7rem' }}>Нічого не знайдено</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default function TeacherDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState('patterns');
  const [patterns, setPatterns] = useState([]);
  const [clusters, setClusters] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Патерни
  const [newPattern, setNewPattern] = useState({ signature: '', hint: '', description: '', taskId: '' });
  const [editingPatternId, setEditingPatternId] = useState(null);
  const [formGlow, setFormGlow] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);

  // Фільтри та Пошук
  const [patternSearchQuery, setPatternSearchQuery] = useState('');
  const [patternTaskFilter, setPatternTaskFilter] = useState('ALL');
  const [taskSearchQuery, setTaskSearchQuery] = useState('');

  // Розширені кластери
  const [expandedClusters, setExpandedClusters] = useState({});
  const [copiedCodeIndex, setCopiedCodeIndex] = useState(null);
  const [clusterSearchQuery, setClusterSearchQuery] = useState('');
  const [clusterTaskFilter, setClusterTaskFilter] = useState('ALL');

  const toggleClusterExpand = (index) => {
    setExpandedClusters(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const handleCopyCode = (code, index) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeIndex(index);
    setTimeout(() => setCopiedCodeIndex(null), 2000);
  };

  const triggerGlow = () => {
    setFormGlow(true);
    setTimeout(() => setFormGlow(false), 1500);
  };

  const handleCopySignature = (sig, index) => {
    navigator.clipboard.writeText(sig);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleUseSignature = (sig, taskId) => {
    setNewPattern(prev => ({ 
      ...prev, 
      signature: sig,
      taskId: taskId || ''
    }));
    triggerGlow();
    const cardEl = document.getElementById('pattern-form-card');
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleEditPatternClick = (p) => {
    setEditingPatternId(p.id);
    setNewPattern({
      signature: p.astSignature?.signature || '',
      hint: p.hintTemplate || '',
      description: p.problemCategory || '',
      taskId: p.taskId || ''
    });
    triggerGlow();
    const cardEl = document.getElementById('pattern-form-card');
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCancelPatternEdit = () => {
    setEditingPatternId(null);
    setNewPattern({ signature: '', hint: '', description: '', taskId: '' });
  };
  
  // Завдання
  const [newTask, setNewTask] = useState({ 
    title: '', 
    description: '', 
    difficulty: 'EASY', 
    xp: 100, 
    testCases: [{ inputData: '', expectedOutput: '', isHidden: false }]
  });
  const [editingTaskId, setEditingTaskId] = useState(null); // null = Створення, id = Редагування

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'TEACHER')) {
      router.push('/');
    } else if (user) {
      fetchData();
    }
  }, [user, authLoading, router]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [patternsRes, clustersRes, tasksRes] = await Promise.all([
        fetch('http://127.0.0.1:3001/ai-patterns'),
        fetch('http://127.0.0.1:3001/ai-patterns/clusters'),
        fetch('http://127.0.0.1:3001/tasks')
      ]);
      setPatterns(await patternsRes.json());
      setClusters(await clustersRes.json());
      setTasks(await tasksRes.json());
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const handlePatternSubmit = async (e) => {
    e.preventDefault();
    try {
      const isEditing = editingPatternId !== null;
      const url = isEditing 
        ? `http://127.0.0.1:3001/ai-patterns/${editingPatternId}` 
        : 'http://127.0.0.1:3001/ai-patterns';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPattern)
      });
      if (res.ok) {
        setNewPattern({ signature: '', hint: '', description: '', taskId: '' });
        setEditingPatternId(null);
        fetchData();
      } else {
        alert("Не вдалося зберегти підказку");
      }
    } catch (error) { 
      alert("Помилка при збереженні патерна"); 
    }
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    try {
      const isEditing = editingTaskId !== null;
      const url = isEditing 
        ? `http://127.0.0.1:3001/tasks/${editingTaskId}` 
        : 'http://127.0.0.1:3001/tasks';
      
      const method = isEditing ? 'PUT' : 'POST';

      const payload = {
        title: newTask.title,
        description: newTask.description,
        difficulty: newTask.difficulty,
        xp: Number(newTask.xp),
        testCases: newTask.testCases || []
      };

      if (!isEditing) {
        payload.authorId = user.id;
      }

      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setNewTask({ 
          title: '', 
          description: '', 
          difficulty: 'EASY', 
          xp: 100, 
          testCases: [{ inputData: '', expectedOutput: '', isHidden: false }] 
        });
        setEditingTaskId(null);
        fetchData();
      } else {
        alert("Не вдалося зберегти завдання");
      }
    } catch (error) { 
      alert("Помилка з'єднання"); 
    }
  };

  const handleEditClick = (task) => {
    setEditingTaskId(task.id);
    setNewTask({
      title: task.title,
      description: task.description,
      difficulty: task.difficulty,
      xp: task.xp ?? (task.difficulty === 'EASY' ? 100 : task.difficulty === 'MEDIUM' ? 250 : 500),
      testCases: task.testCases && task.testCases.length > 0
        ? task.testCases.map(tc => ({
            inputData: tc.inputData || '',
            expectedOutput: tc.expectedOutput || '',
            isHidden: !!tc.isHidden
          }))
        : [{ inputData: '', expectedOutput: '', isHidden: false }]
    });
  };

  const handleCancelEdit = () => {
    setEditingTaskId(null);
    setNewTask({ 
      title: '', 
      description: '', 
      difficulty: 'EASY', 
      xp: 100, 
      testCases: [{ inputData: '', expectedOutput: '', isHidden: false }] 
    });
  };

  const handleDeleteTask = async (id) => {
    if (!confirm("Ви впевнені, що хочете видалити це завдання? Всі пов'язані спроби студентів також будуть вилучені.")) return;
    try {
      const res = await fetch(`http://127.0.0.1:3001/tasks/${id}`, { 
        method: 'DELETE' 
      });
      if (res.ok) {
        if (editingTaskId === id) {
          handleCancelEdit();
        }
        fetchData();
      } else {
        alert("Не вдалося видалити завдання");
      }
    } catch (error) { 
      alert("Помилка з'єднання"); 
    }
  };

  const handleDeletePattern = async (id) => {
    if (!confirm("Ви впевнені?")) return;
    try {
      const res = await fetch(`http://127.0.0.1:3001/ai-patterns/${id}`, { method: 'DELETE' });
      if (res.ok) fetchData();
    } catch (error) { alert("Помилка"); }
  };

  const filteredPatterns = patterns.filter(p => {
    if (patternTaskFilter !== 'ALL') {
      if (patternTaskFilter === 'UNIVERSAL') {
        if (p.taskId !== null) return false;
      } else {
        if (p.taskId !== patternTaskFilter) return false;
      }
    }
    if (patternSearchQuery.trim() !== '') {
      const query = patternSearchQuery.toLowerCase();
      const matchesDesc = p.problemCategory?.toLowerCase().includes(query);
      const matchesSig = p.astSignature?.signature?.toLowerCase().includes(query);
      const matchesTask = p.task?.title?.toLowerCase().includes(query);
      return matchesDesc || matchesSig || matchesTask;
    }
    return true;
  });

  const filteredTasks = tasks.filter(t => {
    if (taskSearchQuery.trim() !== '') {
      const query = taskSearchQuery.toLowerCase();
      const matchesTitle = t.title?.toLowerCase().includes(query);
      const matchesDesc = t.description?.toLowerCase().includes(query);
      return matchesTitle || matchesDesc;
    }
    return true;
  });

  const filteredClusters = clusters.filter(c => {
    if (clusterTaskFilter !== 'ALL' && c.taskId !== clusterTaskFilter) {
      return false;
    }
    if (clusterSearchQuery.trim() !== '') {
      const query = clusterSearchQuery.toLowerCase();
      return (
        c.codeSample?.toLowerCase().includes(query) || 
        c.signature?.toLowerCase().includes(query) ||
        c.taskTitle?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  if (authLoading || loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
        <div className="text-secondary mt-2">Завантаження панелі...</div>
      </div>
    );
  }

  return (
    <div className="container py-4" style={{ maxWidth: '1200px' }}>
      {/* Шапка панелі */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold text-bright mb-1" style={{ fontSize: '1.75rem' }}>Панель Викладача</h2>
          <p className="text-secondary small mb-0">Керування розумними підказками та алгоритмічними завданнями</p>
        </div>
        <div className="bg-dark p-1 rounded-pill border border-secondary d-flex shadow-sm">
          <button 
            className={`btn btn-sm rounded-pill px-3 py-1 fw-semibold transition-all ${activeTab === 'patterns' ? 'btn-primary' : 'btn-link text-decoration-none text-secondary'}`}
            style={{ fontSize: '0.8rem' }}
            onClick={() => setActiveTab('patterns')}
          >
            <i className="bi bi-cpu me-1"></i> Підказки
          </button>
          <button 
            className={`btn btn-sm rounded-pill px-3 py-1 fw-semibold transition-all ${activeTab === 'tasks' ? 'btn-primary' : 'btn-link text-decoration-none text-secondary'}`}
            style={{ fontSize: '0.8rem' }}
            onClick={() => setActiveTab('tasks')}
          >
            <i className="bi bi-list-task me-1"></i> Завдання
          </button>
        </div>
      </div>

      {activeTab === 'patterns' ? (
        <div className="row g-4">
          <div className="col-lg-6">
            <div className="card bg-dark border-secondary p-3 rounded-4 shadow-sm h-100">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="text-bright mb-0 fw-bold">Кластеризація помилок студентів</h6>
                <span className="badge bg-secondary bg-opacity-20 text-bright rounded-pill px-2 py-1" style={{ fontSize: '0.68rem' }}>
                  {filteredClusters.length} груп(и)
                </span>
              </div>
              
              <div className="row g-2 mb-3">
                <div className="col-sm-6">
                  <input 
                    type="text" 
                    className="form-control form-control-sm bg-transparent border-secondary text-bright h-100" 
                    placeholder="🔍 Фільтр помилок за кодом..."
                    value={clusterSearchQuery}
                    onChange={e => setClusterSearchQuery(e.target.value)}
                    style={{ borderRadius: '8px', fontSize: '0.75rem' }}
                  />
                </div>
                <div className="col-sm-6 d-flex align-items-center">
                  <SearchableTaskSelect 
                    tasks={tasks}
                    selectedValue={clusterTaskFilter}
                    onChange={setClusterTaskFilter}
                    includeAll={true}
                  />
                </div>
              </div>

              <div className="overflow-auto list-group gap-2.5" style={{ maxHeight: '420px' }}>
                {filteredClusters.map((c, i) => (
                  <div 
                    key={i} 
                    className="list-group-item bg-secondary bg-opacity-10 border-0 rounded-3 p-3 d-flex flex-column gap-2 transition-all"
                    style={{
                      borderLeft: c.count >= 5 
                        ? '4px solid #dc3545' 
                        : c.count >= 2 
                          ? '4px solid #ffc107' 
                          : '4px solid #0dcaf0',
                      borderRadius: '8px'
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center gap-1.5 flex-wrap">
                        <span className="badge bg-primary bg-opacity-25 text-primary rounded-pill px-2 py-1" style={{ fontSize: '0.68rem' }}>
                          <i className="bi bi-people me-1"></i> {c.count} студентів
                        </span>
                        {c.count >= 5 ? (
                          <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill px-2 py-1" style={{ fontSize: '0.62rem' }}>
                            <i className="bi bi-fire me-1"></i>Критична
                          </span>
                        ) : c.count >= 2 ? (
                          <span className="badge bg-warning bg-opacity-10 text-warning rounded-pill px-2 py-1" style={{ fontSize: '0.62rem' }}>
                            <i className="bi bi-exclamation-triangle me-1"></i>Часта
                          </span>
                        ) : (
                          <span className="badge bg-info bg-opacity-10 text-info rounded-pill px-2 py-1" style={{ fontSize: '0.62rem' }}>
                            <i className="bi bi-info-circle me-1"></i>Поодинока
                          </span>
                        )}
                        <span className="badge bg-secondary bg-opacity-25 text-bright rounded-pill px-2 py-1" style={{ fontSize: '0.68rem' }}>
                          <i className="bi bi-puzzle me-1"></i> {c.taskTitle}
                        </span>
                      </div>
                      
                      <button 
                        className="btn btn-sm btn-link text-primary p-0 text-decoration-none fw-semibold" 
                        style={{ fontSize: '0.72rem' }}
                        onClick={() => handleUseSignature(c.signature, c.taskId)}
                      >
                        Використати сигнатуру
                      </button>
                    </div>

                    <div className="d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-center bg-black bg-opacity-40 px-2.5 py-1 border-bottom border-secondary border-opacity-10 rounded-top" style={{ fontSize: '0.65rem' }}>
                        <span className="text-secondary code-font">python_solution.py</span>
                        <div className="d-flex gap-2.5">
                          <button 
                            type="button"
                            className="btn btn-link text-secondary p-0 text-decoration-none transition-all"
                            onClick={(e) => { e.stopPropagation(); handleCopyCode(c.codeSample, i); }}
                            style={{ fontSize: '0.65rem', outline: 'none' }}
                          >
                            {copiedCodeIndex === i ? (
                              <span className="text-success"><i className="bi bi-check-lg"></i> Скопійовано код</span>
                            ) : (
                              <span><i className="bi bi-clipboard me-1"></i>Код</span>
                            )}
                          </button>
                          <button 
                            type="button"
                            className="btn btn-link text-secondary p-0 text-decoration-none transition-all"
                            onClick={(e) => { e.stopPropagation(); toggleClusterExpand(i); }}
                            style={{ fontSize: '0.65rem', outline: 'none' }}
                          >
                            {expandedClusters[i] ? (
                              <span><i className="bi bi-chevron-up me-1"></i>Згорнути</span>
                            ) : (
                              <span><i className="bi bi-chevron-down me-1"></i>Розгорнути</span>
                            )}
                          </button>
                        </div>
                      </div>
                      
                      <pre 
                        className="code-font small text-main bg-black bg-opacity-30 p-2.5 m-0" 
                        style={{ 
                          maxHeight: expandedClusters[i] ? 'none' : '75px', 
                          fontSize: '0.7rem', 
                          overflow: 'auto',
                          borderTopLeftRadius: 0,
                          borderTopRightRadius: 0,
                          borderBottomLeftRadius: '6px',
                          borderBottomRightRadius: '6px'
                        }}
                      >
                        {c.codeSample}
                      </pre>
                    </div>

                    <div className="d-flex justify-content-between align-items-center text-secondary small code-font mt-1" style={{ fontSize: '0.65rem' }}>
                      <span>Sig: {c.signature.substring(0, 30)}...</span>
                      <button
                        type="button"
                        className="btn btn-link text-secondary p-0 text-decoration-none transition-all"
                        style={{ fontSize: '0.68rem', outline: 'none' }}
                        onClick={() => handleCopySignature(c.signature, i)}
                        title="Скопіювати сигнатуру"
                      >
                        {copiedIndex === i ? (
                          <span className="text-success"><i className="bi bi-check-lg me-1"></i>Скопійовано</span>
                        ) : (
                          <span><i className="bi bi-clipboard"></i></span>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
                {filteredClusters.length === 0 && (
                  <div className="text-center py-5 text-secondary small">Нічого не знайдено за вашим запитом.</div>
                )}
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div 
              id="pattern-form-card"
              className="card bg-dark border-secondary p-3 rounded-4 shadow-sm h-100 transition-all"
              style={{
                borderColor: formGlow ? 'var(--accent-primary)' : 'rgba(255, 255, 255, 0.08)',
                boxShadow: formGlow ? '0 0 20px rgba(255, 161, 22, 0.3)' : 'none',
                transition: 'all 0.4s ease-in-out'
              }}
            >
              <h6 className="text-bright mb-3 fw-bold">
                {editingPatternId !== null ? <><i className="bi bi-pencil me-1.5"></i>Редагувати розумну підказку</> : <><i className="bi bi-plus-circle me-1.5"></i>Додати розумну підказку</>}
              </h6>
              <form onSubmit={handlePatternSubmit} className="d-flex flex-column gap-2.5">
                <div>
                  <label className="form-label text-secondary small mb-1">Прив'язати до завдання (Опціонально)</label>
                  <SearchableTaskSelect 
                    tasks={tasks}
                    selectedValue={newPattern.taskId || ''}
                    onChange={val => setNewPattern({...newPattern, taskId: val})}
                  />
                </div>
                <div>
                  <label className="form-label text-secondary small mb-1">Сигнатура (AST Hash)</label>
                  <input 
                    type="text" 
                    className="form-control form-control-sm bg-transparent border-secondary text-primary code-font" 
                    value={newPattern.signature} 
                    onChange={e => setNewPattern({...newPattern, signature: e.target.value})} 
                    required 
                  />
                </div>
                <div>
                  <label className="form-label text-secondary small mb-1">Опис проблеми</label>
                  <input 
                    type="text" 
                    className="form-control form-control-sm bg-transparent border-secondary text-bright" 
                    value={newPattern.description} 
                    onChange={e => setNewPattern({...newPattern, description: e.target.value})} 
                    placeholder="Напр. Неефективний цикл" 
                    required 
                  />
                </div>
                <div>
                  <label className="form-label text-secondary small mb-1">Текст підказки (AI Hint)</label>
                  <textarea 
                    className="form-control form-control-sm bg-transparent border-secondary text-bright" 
                    rows="3" 
                    value={newPattern.hint} 
                    onChange={e => setNewPattern({...newPattern, hint: e.target.value})} 
                    placeholder="Спробуйте використати..." 
                    required
                  ></textarea>
                </div>
                
                <div className="d-flex gap-2 mt-2">
                  {editingPatternId !== null && (
                    <button 
                      type="button" 
                      onClick={handleCancelPatternEdit} 
                      className="btn btn-sm btn-outline-secondary w-50 rounded-pill py-2 fw-bold"
                    >
                      Скасувати
                    </button>
                  )}
                  <button 
                    type="submit" 
                    className={`btn btn-sm py-2 fw-bold rounded-pill ${editingPatternId !== null ? 'btn-primary w-50' : 'btn-success w-100'}`}
                  >
                    {editingPatternId !== null ? <><i className="bi bi-floppy me-1"></i> Зберегти зміни</> : <><i className="bi bi-plus-circle me-1"></i> Зберегти патерн</>}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="col-12 mt-4">
            <div className="card bg-dark border-secondary p-3 rounded-4 shadow-sm">
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-2 mb-3">
                <h6 className="text-bright mb-0 fw-bold">Активні підказки у системі</h6>
                
                <div className="d-flex flex-column flex-sm-row gap-2 w-100 w-md-auto" style={{ maxWidth: '500px' }}>
                  <input 
                    type="text" 
                    className="form-control form-control-sm bg-transparent border-secondary text-bright" 
                    placeholder="🔍 Пошук підказки..."
                    value={patternSearchQuery}
                    onChange={e => setPatternSearchQuery(e.target.value)}
                    style={{ borderRadius: '8px', fontSize: '0.75rem' }}
                  />
                  <div style={{ minWidth: '220px' }}>
                    <SearchableTaskSelect 
                      tasks={tasks}
                      selectedValue={patternTaskFilter}
                      onChange={setPatternTaskFilter}
                      includeAll={true}
                      includeUniversal={true}
                    />
                  </div>
                </div>
              </div>
              
              <div className="table-responsive" style={{ maxHeight: '350px' }}>
                <table className="table table-dark table-hover mb-0 align-middle" style={{ fontSize: '0.8rem' }}>
                  <thead>
                    <tr>
                      <th style={{ padding: '8px 12px' }}>Опис проблеми</th>
                      <th style={{ padding: '8px 12px' }}>Завдання</th>
                      <th style={{ padding: '8px 12px' }}>Сигнатура (AST)</th>
                      <th style={{ padding: '8px 12px', textAlign: 'end' }}>Дії</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPatterns.map(p => (
                      <tr key={p.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                        <td style={{ padding: '8px 12px' }} className="fw-semibold text-bright">{p.problemCategory}</td>
                        <td style={{ padding: '8px 12px' }}>
                          {p.task ? (
                            <span className="badge bg-secondary bg-opacity-20 text-bright rounded-pill px-2.5 py-1" style={{ fontSize: '0.7rem' }}>
                              {p.task.title}
                            </span>
                          ) : (
                            <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-2.5 py-1" style={{ fontSize: '0.7rem' }}>
                              Універсальна
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '8px 12px' }} className="code-font text-primary">{p.astSignature?.signature?.substring(0, 25)}...</td>
                        <td style={{ padding: '8px 12px', textAlign: 'end' }}>
                          <div className="d-flex gap-1.5 justify-content-end">
                            <button 
                              className="btn btn-xs btn-outline-primary rounded-pill px-2.5 py-1" 
                              style={{ fontSize: '0.7rem' }}
                              onClick={() => handleEditPatternClick(p)}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button 
                              className="btn btn-xs btn-outline-danger rounded-pill px-2.5 py-1" 
                              style={{ fontSize: '0.7rem' }}
                              onClick={() => handleDeletePattern(p.id)}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredPatterns.length === 0 && (
                      <tr>
                        <td colSpan="4" className="text-center py-4 text-secondary">
                          Нічого не знайдено за вказаними фільтрами.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="card bg-dark border-secondary p-3 rounded-4 shadow-sm sticky-top" style={{ top: '80px' }}>
              <h6 className="text-bright mb-3 fw-bold">
                {editingTaskId !== null ? <><i className="bi bi-pencil me-1.5"></i> Редагувати завдання</> : <><i className="bi bi-plus-circle me-1.5"></i> Нове завдання</>}
              </h6>
              <form onSubmit={handleTaskSubmit} className="d-flex flex-column gap-2.5">
                <div>
                  <label className="form-label text-secondary small mb-1">Назва алгоритму</label>
                  <input 
                    type="text" 
                    className="form-control form-control-sm bg-transparent border-secondary text-bright fw-semibold" 
                    value={newTask.title} 
                    onChange={e => setNewTask({...newTask, title: e.target.value})} 
                    required 
                  />
                </div>
                
                <div className="row g-2">
                  <div className="col-6">
                    <label className="form-label text-secondary small mb-1">Складність</label>
                    <select 
                      className="form-select form-select-sm bg-dark border-secondary text-bright" 
                      value={newTask.difficulty} 
                      onChange={e => setNewTask({...newTask, difficulty: e.target.value})}
                    >
                      <option value="EASY">EASY</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="HARD">HARD</option>
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label text-secondary small mb-1">Нагорода XP</label>
                    <input 
                      type="number" 
                      min="1"
                      className="form-control form-control-sm bg-transparent border-secondary text-primary fw-bold" 
                      value={newTask.xp} 
                      onChange={e => setNewTask({...newTask, xp: e.target.value})} 
                      required 
                    />
                  </div>
                </div>

                <div className="d-flex flex-column gap-2 mb-1">
                  <div className="d-flex justify-content-between align-items-center">
                    <label className="form-label text-secondary small mb-0 fw-bold">Тест-кейси для перевірки</label>
                    <button 
                      type="button"
                      className="btn btn-xs btn-outline-primary rounded-pill px-2.5 py-0.5"
                      style={{ fontSize: '0.68rem' }}
                      onClick={() => {
                        setNewTask(prev => ({
                          ...prev,
                          testCases: [...(prev.testCases || []), { inputData: '', expectedOutput: '', isHidden: false }]
                        }));
                      }}
                    >
                      <i className="bi bi-plus-circle me-1"></i> Додати тест
                    </button>
                  </div>
                  
                  <div className="d-flex flex-column gap-2 overflow-auto" style={{ maxHeight: '180px', paddingRight: '4px' }}>
                    {(newTask.testCases || []).map((tc, idx) => (
                      <div key={idx} className="p-2 border border-secondary rounded bg-dark bg-opacity-50 position-relative d-flex flex-column gap-1.5">
                        <div className="d-flex justify-content-between align-items-center mb-0.5">
                          <span className="badge bg-secondary bg-opacity-25 text-bright" style={{ fontSize: '0.62rem' }}>
                            Тест #{idx + 1}
                          </span>
                          <div className="d-flex align-items-center gap-2">
                            <label className="d-flex align-items-center gap-1 text-secondary" style={{ fontSize: '0.65rem', cursor: 'pointer' }}>
                              <input 
                                type="checkbox"
                                checked={!!tc.isHidden}
                                onChange={e => {
                                  const updated = [...newTask.testCases];
                                  updated[idx].isHidden = e.target.checked;
                                  setNewTask({...newTask, testCases: updated});
                                }}
                              /> Прихований
                            </label>
                            {newTask.testCases.length > 1 && (
                              <button 
                                type="button"
                                className="btn btn-link text-danger p-0 m-0 text-decoration-none"
                                style={{ fontSize: '0.75rem', border: 0, background: 'transparent' }}
                                onClick={() => {
                                  const updated = newTask.testCases.filter((_, i) => i !== idx);
                                  setNewTask({...newTask, testCases: updated});
                                }}
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            )}
                          </div>
                        </div>

                        <div>
                          <input 
                            type="text"
                            placeholder="Вхідні дані (stdin, напр. [4,2,3]\n5)"
                            className="form-control form-control-sm bg-transparent border-secondary text-bright code-font"
                            style={{ fontSize: '0.72rem', padding: '4px 8px' }}
                            value={tc.inputData}
                            onChange={e => {
                              const updated = [...newTask.testCases];
                              updated[idx].inputData = e.target.value;
                              setNewTask({...newTask, testCases: updated});
                            }}
                          />
                        </div>

                        <div>
                          <input 
                            type="text"
                            placeholder="Очікуваний результат (stdout)"
                            className="form-control form-control-sm bg-transparent border-secondary text-primary code-font"
                            style={{ fontSize: '0.72rem', padding: '4px 8px' }}
                            value={tc.expectedOutput}
                            onChange={e => {
                              const updated = [...newTask.testCases];
                              updated[idx].expectedOutput = e.target.value;
                              setNewTask({...newTask, testCases: updated});
                            }}
                            required
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="small text-secondary px-1" style={{ fontSize: '0.65rem', lineHeight: '1.2' }}>
                    <i className="bi bi-info-circle me-1"></i>
                    Ввід через <code>sys.stdin</code>, очікуваний результат порівнюється з <code>print</code>.
                  </div>
                </div>
                
                <div>
                  <label className="form-label text-secondary small mb-1">Опис умови задачі</label>
                  <textarea 
                    className="form-control form-control-sm bg-transparent border-secondary text-bright" 
                    rows="4" 
                    value={newTask.description} 
                    onChange={e => setNewTask({...newTask, description: e.target.value})} 
                    required
                  ></textarea>
                </div>
                
                <div className="d-flex gap-2 mt-2">
                  {editingTaskId !== null && (
                    <button 
                      type="button" 
                      onClick={handleCancelEdit} 
                      className="btn btn-sm btn-outline-secondary w-50 rounded-pill py-2 fw-bold"
                    >
                      Скасувати
                    </button>
                  )}
                  <button 
                    type="submit" 
                    className={`btn btn-sm py-2 fw-bold rounded-pill ${editingTaskId !== null ? 'btn-primary w-50' : 'btn-success w-100'}`}
                  >
                    {editingTaskId !== null ? <><i className="bi bi-floppy me-1"></i> Зберегти</> : <><i className="bi bi-send me-1"></i> Опублікувати</>}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="card bg-dark border-secondary p-3 rounded-4 shadow-sm">
              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2 mb-3">
                <h6 className="text-bright mb-0 fw-bold">Список завдань у системі</h6>
                <div style={{ maxWidth: '250px' }} className="w-100">
                  <input 
                    type="text" 
                    className="form-control form-control-sm bg-transparent border-secondary text-bright" 
                    placeholder="🔍 Пошук за назвою..."
                    value={taskSearchQuery}
                    onChange={e => setTaskSearchQuery(e.target.value)}
                    style={{ borderRadius: '8px', fontSize: '0.75rem' }}
                  />
                </div>
              </div>
              <div className="table-responsive" style={{ maxHeight: '520px' }}>
                <table className="table table-dark table-hover mb-0 align-middle" style={{ fontSize: '0.8rem' }}>
                  <thead>
                    <tr>
                      <th style={{ padding: '10px 12px' }}>Назва задачі</th>
                      <th style={{ padding: '10px 12px', textAlign: 'center', width: '90px' }}>Складність</th>
                      <th style={{ padding: '10px 12px', textAlign: 'center', width: '80px' }}>Досвід</th>
                      <th style={{ padding: '10px 12px', width: '150px' }}>Очікуваний вивід</th>
                      <th style={{ padding: '10px 12px', textAlign: 'end', width: '140px' }}>Дії</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTasks.map(t => (
                      <tr key={t.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                        <td style={{ padding: '10px 12px' }}>
                          <span className="text-bright fw-bold d-block">{t.title}</span>
                          <span className="text-secondary small text-truncate d-block" style={{ maxWidth: '280px', opacity: 0.65, fontSize: '0.72rem' }}>
                            {t.description}
                          </span>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                          <span className={`badge rounded-pill px-2 py-1 ${t.difficulty === 'EASY' ? 'bg-success' : t.difficulty === 'MEDIUM' ? 'bg-warning text-dark' : 'bg-danger'}`} style={{ fontSize: '0.65rem' }}>
                            {t.difficulty}
                          </span>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }} className="text-primary fw-bold">
                          +{t.xp ?? 100}
                        </td>
                        <td style={{ padding: '10px 12px' }} className="code-font text-secondary small">
                          {t.testCases && t.testCases.length > 0 ? (
                            <span className="d-flex align-items-center gap-1">
                              <span>{t.testCases[0].expectedOutput}</span>
                              {t.testCases.length > 1 && (
                                <span className="badge bg-secondary bg-opacity-25 text-bright" style={{ fontSize: '0.6rem' }}>
                                  +{t.testCases.length - 1}
                                </span>
                              )}
                            </span>
                          ) : '-'}
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'end' }}>
                          <div className="d-flex gap-1.5 justify-content-end">
                            <button 
                              className="btn btn-xs btn-outline-primary rounded-pill px-2.5 py-1"
                              style={{ fontSize: '0.72rem' }}
                              onClick={() => handleEditClick(t)}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button 
                              className="btn btn-xs btn-outline-danger rounded-pill px-2.5 py-1"
                              style={{ fontSize: '0.72rem' }}
                              onClick={() => handleDeleteTask(t.id)}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredTasks.length === 0 && (
                      <tr>
                        <td colSpan="5" className="text-center py-5 text-secondary">
                          Завдань не знайдено за вашим запитом.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
