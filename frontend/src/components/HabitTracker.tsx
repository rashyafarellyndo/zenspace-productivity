import React, { useState } from 'react';
import { Plus, Trash2, Flame, Calendar, Check } from 'lucide-react';

export interface Habit {
  id: string;
  name: string;
  streak: number;
  history: string[]; // YYYY-MM-DD
  createdAt: string;
}

interface HabitTrackerProps {
  habits: Habit[];
  onAddHabit: (name: string) => void;
  onToggleHabit: (id: string, date: string) => void;
  onDeleteHabit: (id: string) => void;
}

export const HabitTracker: React.FC<HabitTrackerProps> = ({
  habits,
  onAddHabit,
  onToggleHabit,
  onDeleteHabit
}) => {
  const [newHabitName, setNewHabitName] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    onAddHabit(newHabitName);
    setNewHabitName('');
    setShowAddForm(false);
  };

  // Generate last 7 days (Indonesian days names)
  const getLast7Days = () => {
    const days = [];
    const localeDays = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      
      const offset = d.getTimezoneOffset();
      const localDate = new Date(d.getTime() - offset * 60 * 1000);
      const dateStr = localDate.toISOString().split('T')[0];

      days.push({
        dateStr,
        dayName: localeDays[d.getDay()],
        dayNum: d.getDate(),
        isToday: i === 0,
      });
    }
    return days;
  };

  const last7Days = getLast7Days();

  return (
    <div className="glass-panel p-6 animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Calendar style={{ color: 'var(--color-secondary)' }} />
          Kebiasaan (Habit Tracker)
        </h3>
        <button
          className="glass-button"
          onClick={() => setShowAddForm(!showAddForm)}
          style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', background: 'var(--color-secondary)' }}
          onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 0 15px rgba(6, 182, 212, 0.4)'}
          onMouseLeave={(e) => e.currentTarget.style.boxShadow = 'none'}
        >
          <Plus size={16} /> {showAddForm ? 'Batal' : 'Kebiasaan Baru'}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="glass-panel p-4 animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'rgba(255,255,255,0.02)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Nama Kebiasaan</label>
            <input
              type="text"
              placeholder="Contoh: Olahraga, Membaca Buku, Minum Air..."
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              className="glass-input"
              required
            />
          </div>
          <button type="submit" className="glass-button" style={{ background: 'var(--color-secondary)', alignSelf: 'flex-start' }}>
            Simpan Kebiasaan
          </button>
        </form>
      )}

      {/* Habits List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {habits.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>Mulai kebiasaan barumu hari ini!</p>
        ) : (
          habits.map((habit) => (
            <div key={habit.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{habit.name}</h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.1rem' }}>
                    <Flame size={14} style={{ color: habit.streak > 0 ? 'var(--color-accent)' : 'var(--text-muted)' }} />
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                      Streak: {habit.streak} Hari
                    </span>
                  </div>
                </div>
                
                <button
                  onClick={() => onDeleteHabit(habit.id)}
                  style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', opacity: 0.6 }}
                  title="Hapus"
                  onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                  onMouseLeave={(e) => e.currentTarget.style.opacity = '0.6'}
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {/* 7-Day Grid */}
              <div style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(255,255,255,0.01)', padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,255,255,0.03)' }}>
                {last7Days.map((day) => {
                  const isCompleted = habit.history.includes(day.dateStr);
                  return (
                    <div
                      key={day.dateStr}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.35rem',
                        flex: '1',
                      }}
                    >
                      <span style={{ fontSize: '0.7rem', color: day.isToday ? 'var(--color-secondary)' : 'var(--text-muted)', fontWeight: day.isToday ? 700 : 500 }}>
                        {day.dayName}
                      </span>
                      <button
                        onClick={() => onToggleHabit(habit.id, day.dateStr)}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          border: isCompleted
                            ? 'none'
                            : day.isToday
                            ? '2px solid var(--color-secondary)'
                            : '2px solid rgba(255,255,255,0.1)',
                          background: isCompleted
                            ? 'linear-gradient(135deg, var(--color-secondary) 0%, #0891b2 100%)'
                            : 'transparent',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#fff',
                          boxShadow: isCompleted ? '0 0 10px rgba(6, 182, 212, 0.3)' : 'none',
                          transition: 'all 0.2s ease',
                        }}
                        title={day.dateStr}
                      >
                        {isCompleted && <Check size={16} strokeWidth={3} />}
                        {!isCompleted && day.isToday && (
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-secondary)' }}>
                            {day.dayNum}
                          </span>
                        )}
                        {!isCompleted && !day.isToday && (
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                            {day.dayNum}
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
