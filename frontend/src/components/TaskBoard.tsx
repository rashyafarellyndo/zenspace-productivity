import React, { useState } from 'react';
import { Plus, Trash2, ArrowRight, ArrowLeft, Check, ClipboardList } from 'lucide-react';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'inprogress' | 'done';
  category: string;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
}

interface TaskBoardProps {
  tasks: Task[];
  onAddTask: (title: string, description: string, category: string, priority: 'low' | 'medium' | 'high') => void;
  onUpdateStatus: (id: string, status: 'todo' | 'inprogress' | 'done') => void;
  onDeleteTask: (id: string) => void;
}

export const TaskBoard: React.FC<TaskBoardProps> = ({
  tasks,
  onAddTask,
  onUpdateStatus,
  onDeleteTask
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Personal');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask(title, description, category, priority);
    setTitle('');
    setDescription('');
    setCategory('Personal');
    setPriority('medium');
    setShowAddForm(false);
  };

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'low': return 'var(--color-success)';
      case 'high': return 'var(--color-danger)';
      default: return 'var(--color-warning)';
    }
  };

  const columns: { id: 'todo' | 'inprogress' | 'done'; title: string; subtitle: string; color: string }[] = [
    { id: 'todo', title: 'Harus Selesai', subtitle: 'To Do', color: 'var(--color-primary)' },
    { id: 'inprogress', title: 'Sedang Dikerjakan', subtitle: 'In Progress', color: 'var(--color-secondary)' },
    { id: 'done', title: 'Selesai', subtitle: 'Completed', color: 'var(--color-success)' }
  ];

  return (
    <div className="glass-panel p-6 animate-fade-in col-span-2" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ClipboardList style={{ color: 'var(--color-primary)' }} />
          Papan Tugas (Task Board)
        </h3>
        <button
          className="glass-button"
          onClick={() => setShowAddForm(!showAddForm)}
          style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
        >
          <Plus size={16} /> {showAddForm ? 'Batal' : 'Tugas Baru'}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="glass-panel p-4 animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', background: 'rgba(255,255,255,0.02)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Judul Tugas</label>
            <input
              type="text"
              placeholder="Tulis judul tugas di sini..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="glass-input"
              required
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Deskripsi (Opsional)</label>
            <textarea
              placeholder="Catatan tambahan..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="glass-input"
              style={{ minHeight: '80px', resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="glass-input"
                style={{ padding: '0.70rem 1rem' }}
              >
                <option value="Personal">Personal</option>
                <option value="Work">Kerja</option>
                <option value="Health">Kesehatan</option>
                <option value="Study">Belajar</option>
                <option value="Finance">Keuangan</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Prioritas</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="glass-input"
                style={{ padding: '0.70rem 1rem' }}
              >
                <option value="low">Rendah (Low)</option>
                <option value="medium">Sedang (Medium)</option>
                <option value="high">Tinggi (High)</option>
              </select>
            </div>
          </div>

          <button type="submit" className="glass-button" style={{ alignSelf: 'flex-start', marginTop: '0.5rem' }}>
            Simpan Tugas
          </button>
        </form>
      )}

      {/* Columns */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', alignItems: 'start' }}>
        {columns.map((col) => {
          const colTasks = tasks.filter(t => t.status === col.id);
          return (
            <div key={col.id} className="glass-panel p-4" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column', gap: '1rem', background: 'rgba(255, 255, 255, 0.015)' }}>
              {/* Column Header */}
              <div style={{ borderBottom: `2px solid ${col.color}`, paddingBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{col.title}</h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{col.subtitle}</span>
                </div>
                <span style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '0.2rem 0.6rem', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 600 }}>
                  {colTasks.length}
                </span>
              </div>

              {/* Tasks List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', maxHeight: '450px', paddingRight: '2px' }}>
                {colTasks.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>Tidak ada tugas.</p>
                ) : (
                  colTasks.map((task) => (
                    <div key={task.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', position: 'relative' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <span style={{
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          color: getPriorityColor(task.priority),
                          background: `${getPriorityColor(task.priority)}15`,
                          padding: '0.1rem 0.4rem',
                          borderRadius: '4px',
                          border: `1px solid ${getPriorityColor(task.priority)}30`
                        }}>
                          {task.priority === 'low' ? 'Rendah' : task.priority === 'medium' ? 'Sedang' : 'Tinggi'}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                          {task.category}
                        </span>
                      </div>

                      <h5 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{task.title}</h5>
                      
                      {task.description && (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
                          {task.description}
                        </p>
                      )}

                      {/* Card Actions */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.03)' }}>
                        <button
                          onClick={() => onDeleteTask(task.id)}
                          style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', opacity: 0.6, transition: 'opacity 0.2s' }}
                          title="Hapus"
                          onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                          onMouseLeave={(e) => e.currentTarget.style.opacity = '0.6'}
                        >
                          <Trash2 size={16} />
                        </button>
                        <div style={{ display: 'flex', gap: '0.25rem' }}>
                          {col.id !== 'todo' && (
                            <button
                              onClick={() => onUpdateStatus(task.id, col.id === 'done' ? 'inprogress' : 'todo')}
                              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '4px', color: 'var(--text-secondary)', padding: '0.25rem', cursor: 'pointer' }}
                            >
                              <ArrowLeft size={14} />
                            </button>
                          )}
                          {col.id !== 'done' && (
                            <button
                              onClick={() => onUpdateStatus(task.id, col.id === 'todo' ? 'inprogress' : 'done')}
                              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '4px', color: 'var(--text-secondary)', padding: '0.25rem', cursor: 'pointer' }}
                            >
                              {col.id === 'inprogress' ? <Check size={14} style={{ color: 'var(--color-success)' }} /> : <ArrowRight size={14} />}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
