"use client";
import { useAuth } from '@/context/AuthContext';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const PRESET_AVATARS = [
  { code: 'emoji:👾', label: 'Цифровий Глюк', emoji: '👾' },
  { code: 'emoji:🐍', label: 'Майстер Python', emoji: '🐍' },
  { code: 'emoji:🤖', label: 'ШІ Експерт', emoji: '🤖' },
  { code: 'emoji:🚀', label: 'Алгоритміст', emoji: '🚀' },
  { code: 'emoji:🧠', label: 'Нейромозок', emoji: '🧠' },
  { code: 'emoji:🧙‍♂️', label: 'Код-Маг', emoji: '🧙‍♂️' },
  { code: 'emoji:🛡️', label: 'Кібер-Захисник', emoji: '🛡️' },
  { code: 'emoji:🐱‍💻', label: 'Хакер', emoji: '🐱‍💻' },
];

export default function ProfilePage() {
  const { user, loading, setUser } = useAuth();
  const router = useRouter();

  const [isEditing, setIsEditing] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState('emoji:👾');
  const [avatarFile, setAvatarFile] = useState(null);

  const [submissions, setSubmissions] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user) {
      setEmail(user.email);
      setSelectedAvatar(user.avatar || 'emoji:👾');
      fetchProfileDetails();
    }
  }, [user, loading, router]);

  const fetchProfileDetails = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:3001/users/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setSubmissions(data.submissions || []);
        
        const updatedUser = {
          ...user,
          email: data.email,
          role: data.role,
          xp: data.xp,
          level: data.level,
          avatar: data.avatar
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
      }
    } catch (err) {
      console.error("Не вдалося завантажити деталі профілю", err);
    } finally {
      setLoadingDetails(false);
    }
  };

  if (loading || !user) return <div className="container py-5 text-center">Завантаження...</div>;

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password && password.length < 6) {
      setError('Пароль має бути не менше 6 символів');
      return;
    }

    if (password !== confirmPassword) {
      setError('Паролі не збігаються');
      return;
    }

    setSaving(true);

    try {
      let updatedUserObj = null;

      if (avatarFile) {
        const formData = new FormData();
        formData.append('file', avatarFile);
        
        const uploadRes = await fetch(`http://127.0.0.1:3001/users/${user.id}/avatar`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: formData,
        });

        if (!uploadRes.ok) {
          const errData = await uploadRes.json();
          throw new Error(errData.message || 'Помилка завантаження файлу');
        }

        updatedUserObj = await uploadRes.json();
      }

      const payload = {};
      if (email !== user.email) payload.email = email;
      if (password) payload.password = password;
      if (!avatarFile && selectedAvatar !== user.avatar) payload.avatar = selectedAvatar;

      if (Object.keys(payload).length > 0) {
        const res = await fetch(`http://127.0.0.1:3001/users/${user.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(payload),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || 'Не вдалося оновити профіль');
        }
        updatedUserObj = data;
      }

      if (!updatedUserObj && !avatarFile) {
        setIsEditing(false);
        setSaving(false);
        return;
      }

      const mergedUser = { ...user, ...(updatedUserObj || {}) };
      localStorage.setItem('user', JSON.stringify(mergedUser));
      setUser(mergedUser);
      
      setSuccess('Профіль успішно оновлено!');
      setIsEditing(false);
      setPassword('');
      setConfirmPassword('');
      setAvatarFile(null);
    } catch (err) {
      setError(err.message || 'Помилка мережі при спробі оновити профіль');
    } finally {
      setSaving(false);
    }
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Щойно';
    if (diffMins < 60) return `${diffMins} хв. тому`;
    if (diffHours < 24) return `${diffHours} год. тому`;
    return `${diffDays} дн. тому`;
  };

  return (
    <div className="container py-5">
      <div className="row g-4">
        <div className="col-md-4">
          <div className="card bg-dark border-secondary p-4 text-center h-100 shadow-lg" style={{ borderRadius: '24px' }}>
            <div className="mx-auto mb-3" style={{ 
              width: '100px', height: '100px', borderRadius: '50px', 
              background: user.avatar?.startsWith('emoji:') ? 'linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))' : 'var(--accent-primary)',
              border: user.avatar?.startsWith('emoji:') ? '1px solid rgba(255, 255, 255, 0.1)' : 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center', 
              fontSize: user.avatar?.startsWith('emoji:') ? '3.5rem' : '2.5rem', 
              fontWeight: 'bold', 
              color: user.avatar?.startsWith('emoji:') ? 'inherit' : '#1a1a1a',
              boxShadow: '0 0 20px rgba(255, 161, 22, 0.3)',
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
            
            {!isEditing ? (
              <>
                <h4 className="text-bright fw-bold mb-1">{user.email.split('@')[0]}</h4>
                <p className="text-secondary small mb-4">{user.email}</p>
                
                {success && <div className="alert alert-success py-2 px-3 small rounded-4 mb-3">{success}</div>}
                
                <div className="row g-2 mb-4">
                  <div className="col-6">
                    <div className="bg-secondary bg-opacity-10 p-3 rounded-4">
                      <div className="small text-secondary">Роль</div>
                      <div className="fw-bold text-primary" style={{ fontSize: '0.9rem' }}>{user.role}</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="bg-secondary bg-opacity-10 p-3 rounded-4">
                      <div className="small text-secondary">{user.role === 'STUDENT' ? 'Рівень' : 'Статус'}</div>
                      <div className="fw-bold text-accent" style={{ fontSize: '0.9rem' }}>{user.role === 'STUDENT' ? `Lvl ${user.level}` : 'Активний'}</div>
                    </div>
                  </div>
                </div>

                {user.role === 'STUDENT' && (
                  <div className="bg-secondary bg-opacity-10 p-3 rounded-4 mb-4 text-start">
                    <div className="d-flex justify-content-between small text-secondary mb-1">
                      <span>Накопичено досвіду</span>
                      <span className="fw-bold text-bright">{user.xp} XP</span>
                    </div>
                    <div className="progress" style={{ height: '8px', backgroundColor: 'var(--bg-main)', borderRadius: '4px' }}>
                      <div 
                        className="progress-bar bg-primary" 
                        role="progressbar" 
                        style={{ width: `${(user.xp % 1000) / 10}%`, borderRadius: '4px' }} 
                        aria-valuenow={(user.xp % 1000) / 10} 
                        aria-valuemin="0" 
                        aria-valuemax="100"
                      ></div>
                    </div>
                    <div className="text-end small text-secondary mt-1" style={{ fontSize: '0.7rem' }}>
                      {1000 - (user.xp % 1000)} XP до наступного рівня
                    </div>
                  </div>
                )}

                <button 
                  onClick={() => { setIsEditing(true); setError(''); setSuccess(''); }} 
                  className="btn btn-outline-primary w-100 rounded-pill py-2"
                >
                  Редагувати профіль
                </button>
              </>
            ) : (
              <form onSubmit={handleSave} className="text-start">
                <h5 className="text-bright fw-bold mb-4 text-center">Редагування профілю</h5>
                
                {error && <div className="alert alert-danger py-2 px-3 small rounded-4 mb-3">{error}</div>}

                <div className="mb-3">
                  <label className="form-label text-secondary small d-block mb-2">Оберіть аватарку</label>
                  <div className="row g-2">
                    {PRESET_AVATARS.map((av) => (
                      <div key={av.code} className="col-3">
                        <div 
                          className="p-2 border text-center rounded-3 position-relative transition-all"
                          style={{
                            cursor: 'pointer',
                            backgroundColor: selectedAvatar === av.code && !avatarFile ? 'rgba(255, 161, 22, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                            borderColor: selectedAvatar === av.code && !avatarFile ? 'var(--accent-primary)' : 'rgba(255, 255, 255, 0.08)',
                            fontSize: '1.6rem',
                            boxShadow: selectedAvatar === av.code && !avatarFile ? '0 0 10px rgba(255, 161, 22, 0.2)' : 'none',
                            opacity: avatarFile ? 0.5 : 1
                          }}
                          onClick={() => { setSelectedAvatar(av.code); setAvatarFile(null); }}
                          title={av.label}
                        >
                          {av.emoji}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 text-center">
                    <span className="text-secondary small d-block mb-2">Або завантажте власне фото</span>
                    <input 
                      type="file" 
                      accept="image/png, image/jpeg, image/gif, image/webp" 
                      className="form-control bg-transparent text-secondary border-secondary form-control-sm" 
                      style={{ borderRadius: '8px' }}
                      onChange={(e) => setAvatarFile(e.target.files[0])}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label text-secondary small">Електронна пошта</label>
                  <input 
                    type="email" 
                    className="form-control bg-transparent text-bright border-secondary" 
                    style={{ borderRadius: '12px' }}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label text-secondary small">Новий пароль (необов'язково)</label>
                  <input 
                    type="password" 
                    className="form-control bg-transparent text-bright border-secondary" 
                    style={{ borderRadius: '12px' }}
                    placeholder="Введіть новий пароль"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label text-secondary small">Підтвердження пароля</label>
                  <input 
                    type="password" 
                    className="form-control bg-transparent text-bright border-secondary" 
                    style={{ borderRadius: '12px' }}
                    placeholder="Повторіть новий пароль"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>

                <div className="d-flex gap-2">
                  <button 
                    type="button" 
                    onClick={() => { setIsEditing(false); setAvatarFile(null); }} 
                    className="btn btn-sm btn-outline-secondary w-50 py-2 rounded-pill"
                    disabled={saving}
                  >
                    Скасувати
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-sm btn-primary w-50 py-2 rounded-pill fw-bold"
                    disabled={saving}
                  >
                    {saving ? 'Збереження...' : 'Зберегти'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        <div className="col-md-8">
          <div className="card bg-dark border-secondary p-4 rounded-5 h-100 shadow-sm d-flex flex-column" style={{ minHeight: '450px' }}>
            <h5 className="text-bright mb-4 fw-bold">Остання активність</h5>
            
            {loadingDetails ? (
              <div className="text-center py-5 my-auto">
                <div className="spinner-border text-primary" role="status"></div>
              </div>
            ) : submissions.filter(sub => sub.status === 'SUCCESS').length > 0 ? (
              <div className="list-group list-group-flush bg-transparent overflow-auto" style={{ maxHeight: '420px' }}>
                {submissions
                  .filter(sub => sub.status === 'SUCCESS')
                  .map((sub) => (
                    <div key={sub.id} className="list-group-item bg-transparent border-secondary border-opacity-25 px-0 py-3 d-flex justify-content-between align-items-center">
                      <div>
                        <div className="fw-medium" style={{ fontSize: '0.95rem' }}>
                          <Link 
                            href={`/ide?taskId=${sub.taskId}`} 
                            className="text-decoration-none" 
                            style={{ 
                              color: 'var(--text-bright)', 
                              transition: 'color 0.2s ease',
                              fontWeight: 600
                            }}
                            onMouseEnter={(e) => e.target.style.color = 'var(--accent-primary)'}
                            onMouseLeave={(e) => e.target.style.color = 'var(--text-bright)'}
                          >
                            Вирішення задачі "{sub.task?.title || 'Без назви'}"
                          </Link>
                        </div>
                        <div className="small text-secondary" style={{ fontSize: '0.8rem' }}>
                          {formatTimeAgo(sub.createdAt)} • <i className="bi bi-code-slash text-secondary"></i> {sub.language}
                        </div>
                      </div>
                      <span className="badge rounded-pill px-3 py-2 bg-success bg-opacity-10 text-success" style={{ fontSize: '0.75rem', border: '1px solid currentColor' }}>
                        SUCCESS
                      </span>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="text-center py-5 my-auto text-secondary">
                <div className="fs-1 mb-2 text-secondary"><i className="bi bi-folder2-open"></i></div>
                <div>У вас ще немає успішно вирішених завдань.</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
