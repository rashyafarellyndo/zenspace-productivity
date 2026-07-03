import { useState, useEffect } from 'react';
import { Dashboard } from './components/Dashboard';
import { TaskBoard } from './components/TaskBoard';
import type { Task } from './components/TaskBoard';
import { HabitTracker } from './components/HabitTracker';
import type { Habit } from './components/HabitTracker';
import { PomodoroTimer } from './components/PomodoroTimer';
import './App.css';

const API_BASE = 'http://localhost:3001';

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [backendOffline, setBackendOffline] = useState<boolean>(false);

  // Helper for fetch with local storage fallback
  const fetchWithFallback = async (endpoint: string, options?: RequestInit, fallbackDataKey?: string) => {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, options);
      if (!response.ok) throw new Error('API request failed');
      const data = await response.json();
      if (fallbackDataKey) {
        localStorage.setItem(fallbackDataKey, JSON.stringify(data));
      }
      return data;
    } catch (e) {
      console.warn(`Failed to contact API for ${endpoint}, using localStorage fallback.`, e);
      setBackendOffline(true);
      if (fallbackDataKey) {
        const cached = localStorage.getItem(fallbackDataKey);
        return cached ? JSON.parse(cached) : null;
      }
      throw e;
    }
  };

  // Initial Load
  useEffect(() => {
    const loadData = async () => {
      try {
        const tasksData = await fetchWithFallback('/tasks', {}, 'cached_tasks') || [];
        setTasks(tasksData);
        
        const habitsData = await fetchWithFallback('/habits', {}, 'cached_habits') || [];
        setHabits(habitsData);
      } catch (err) {
        setBackendOffline(true);
      }
    };
    loadData();
    
    // Periodically check if backend comes online
    const checkBackend = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE}/tasks`);
        if (res.ok) {
          setBackendOffline(false);
        }
      } catch (e) {
        setBackendOffline(true);
      }
    }, 10000);

    return () => clearInterval(checkBackend);
  }, []);

  // Tasks actions
  const handleAddTask = async (title: string, description: string, category: string, priority: 'low' | 'medium' | 'high') => {
    try {
      const res = await fetch(`${API_BASE}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, category, priority })
      });
      if (res.ok) {
        const newTask = await res.json();
        setTasks(prev => {
          const updated = [...prev, newTask];
          localStorage.setItem('cached_tasks', JSON.stringify(updated));
          return updated;
        });
        setBackendOffline(false);
      } else {
        throw new Error();
      }
    } catch (e) {
      setBackendOffline(true);
      const mockTask: Task = {
        id: 'mock-' + Math.random().toString(36).substring(2, 11),
        title,
        description,
        status: 'todo',
        category,
        priority,
        createdAt: new Date().toISOString()
      };
      setTasks(prev => {
        const updated = [...prev, mockTask];
        localStorage.setItem('cached_tasks', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const handleUpdateTaskStatus = async (id: string, status: 'todo' | 'inprogress' | 'done') => {
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        const updatedTask = await res.json();
        setTasks(prev => {
          const updated = prev.map(t => t.id === id ? updatedTask : t);
          localStorage.setItem('cached_tasks', JSON.stringify(updated));
          return updated;
        });
        setBackendOffline(false);
      } else {
        throw new Error();
      }
    } catch (e) {
      setBackendOffline(true);
      setTasks(prev => {
        const updated = prev.map(t => t.id === id ? { ...t, status } : t);
        localStorage.setItem('cached_tasks', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setTasks(prev => {
          const updated = prev.filter(t => t.id !== id);
          localStorage.setItem('cached_tasks', JSON.stringify(updated));
          return updated;
        });
        setBackendOffline(false);
      } else {
        throw new Error();
      }
    } catch (e) {
      setBackendOffline(true);
      setTasks(prev => {
        const updated = prev.filter(t => t.id !== id);
        localStorage.setItem('cached_tasks', JSON.stringify(updated));
        return updated;
      });
    }
  };

  // Habits actions
  const handleAddHabit = async (name: string) => {
    try {
      const res = await fetch(`${API_BASE}/habits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      if (res.ok) {
        const newHabit = await res.json();
        setHabits(prev => {
          const updated = [...prev, newHabit];
          localStorage.setItem('cached_habits', JSON.stringify(updated));
          return updated;
        });
        setBackendOffline(false);
      } else {
        throw new Error();
      }
    } catch (e) {
      setBackendOffline(true);
      const mockHabit: Habit = {
        id: 'mock-' + Math.random().toString(36).substring(2, 11),
        name,
        streak: 0,
        history: [],
        createdAt: new Date().toISOString()
      };
      setHabits(prev => {
        const updated = [...prev, mockHabit];
        localStorage.setItem('cached_habits', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const handleToggleHabit = async (id: string, date: string) => {
    try {
      const res = await fetch(`${API_BASE}/habits/${id}/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date })
      });
      if (res.ok) {
        const updatedHabit = await res.json();
        setHabits(prev => {
          const updated = prev.map(h => h.id === id ? updatedHabit : h);
          localStorage.setItem('cached_habits', JSON.stringify(updated));
          return updated;
        });
        setBackendOffline(false);
      } else {
        throw new Error();
      }
    } catch (e) {
      setBackendOffline(true);
      setHabits(prev => {
        const updated = prev.map(h => {
          if (h.id !== id) return h;
          const history = [...h.history];
          const idx = history.indexOf(date);
          if (idx > -1) {
            history.splice(idx, 1);
          } else {
            history.push(date);
          }
          history.sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
          
          // Simple client-side streak approximation
          let streak = 0;
          if (history.length > 0) {
            const todayStr = new Date().toISOString().split('T')[0];
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];
            
            if (history.includes(todayStr) || history.includes(yesterdayStr)) {
              streak = 1;
              let checkDate = new Date(history[0]);
              for (let i = 1; i < history.length; i++) {
                checkDate.setDate(checkDate.getDate() - 1);
                const checkStr = checkDate.toISOString().split('T')[0];
                if (history.includes(checkStr)) {
                  streak++;
                } else {
                  break;
                }
              }
            }
          }

          return { ...h, history, streak };
        });
        localStorage.setItem('cached_habits', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const handleDeleteHabit = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/habits/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setHabits(prev => {
          const updated = prev.filter(h => h.id !== id);
          localStorage.setItem('cached_habits', JSON.stringify(updated));
          return updated;
        });
        setBackendOffline(false);
      } else {
        throw new Error();
      }
    } catch (e) {
      setBackendOffline(true);
      setHabits(prev => {
        const updated = prev.filter(h => h.id !== id);
        localStorage.setItem('cached_habits', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const maxStreak = habits.reduce((max, h) => h.streak > max ? h.streak : max, 0);

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="logo-text">
          🌌 ZenSpace <span className="logo-sub">Fullstack</span>
        </h1>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Status Server:
          </span>
          <span style={{
            display: 'inline-block',
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            backgroundColor: backendOffline ? 'var(--color-danger)' : 'var(--color-success)',
            boxShadow: backendOffline ? '0 0 10px rgba(239, 68, 68, 0.5)' : '0 0 10px rgba(16, 185, 129, 0.5)',
            transition: 'background-color 0.3s'
          }} title={backendOffline ? "Backend Offline (Using Local Cache)" : "Backend Online"} />
          <span style={{ fontSize: '0.75rem', color: backendOffline ? 'var(--color-danger)' : 'var(--color-success)' }}>
            {backendOffline ? 'Offline' : 'Online'}
          </span>
        </div>
      </header>

      <main className="dashboard-grid">
        <Dashboard
          tasksCount={tasks.length}
          completedTasksCount={completedTasks}
          habitsCount={habits.length}
          maxStreak={maxStreak}
        />

        <TaskBoard
          tasks={tasks}
          onAddTask={handleAddTask}
          onUpdateStatus={handleUpdateTaskStatus}
          onDeleteTask={handleDeleteTask}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <PomodoroTimer />
          <HabitTracker
            habits={habits}
            onAddHabit={handleAddHabit}
            onToggleHabit={handleToggleHabit}
            onDeleteHabit={handleDeleteHabit}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
