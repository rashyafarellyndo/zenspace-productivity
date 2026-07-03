import React, { useState, useEffect } from 'react';
import { LayoutDashboard, CheckSquare, Flame, Sparkles } from 'lucide-react';

interface DashboardProps {
  tasksCount: number;
  completedTasksCount: number;
  habitsCount: number;
  maxStreak: number;
}

const QUOTES = [
  { text: "Jika sudah niat harus disertai doa dan ikhtiar yang kuat.", author: "Pepatah" },
  { text: "Fokus Anda menentukan realitas Anda.", author: "Qui-Gon Jinn" },
  { text: "Sedikit demi sedikit, lama-lama menjadi bukit. Konsistensi adalah kunci.", author: "Pepatah" },
  { text: "Satu-satunya cara untuk melakukan pekerjaan hebat adalah dengan mencintai apa yang Anda lakukan.", author: "Steve Jobs" },
  { text: "Keberhasilan bukanlah akhir, kegagalan bukanlah hal fatal: keberanian untuk melanjutkanlah yang terpenting.", author: "Winston Churchill" },
  { text: "Peningkatan kecil setiap hari seiring waktu menghasilkan hasil yang luar biasa.", author: "Robin Sharma" }
];

export const Dashboard: React.FC<DashboardProps> = ({
  tasksCount,
  completedTasksCount,
  habitsCount,
  maxStreak
}) => {
  const [time, setTime] = useState<string>('');
  const [greeting, setGreeting] = useState<string>('');
  const [quote, setQuote] = useState<{ text: string; author: string }>(QUOTES[0]);

  useEffect(() => {
    // Dynamic greeting and clock
    const updateTime = () => {
      const now = new Date();
      const hrs = now.getHours();
      
      let greet = 'Selamat Malam';
      if (hrs >= 5 && hrs < 11) {
        greet = 'Selamat Pagi';
      } else if (hrs >= 11 && hrs < 15) {
        greet = 'Selamat Siang';
      } else if (hrs >= 15 && hrs < 18) {
        greet = 'Selamat Sore';
      }
      
      setGreeting(greet);
      setTime(now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    
    // Select random quote
    const randomIdx = Math.floor(Math.random() * QUOTES.length);
    setQuote(QUOTES[randomIdx]);

    return () => clearInterval(interval);
  }, []);

  const taskPercentage = tasksCount > 0 ? Math.round((completedTasksCount / tasksCount) * 100) : 0;

  return (
    <div className="glass-panel p-6 animate-fade-in" style={{ gridColumn: 'span 3', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.25rem', background: 'linear-gradient(135deg, #fff 0%, var(--color-primary) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {greeting}, Zen User
          </h2>
          <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={16} className="text-secondary" style={{ color: 'var(--color-secondary)' }} />
            Selamat datang di ruang fokus dan produktivitas Anda.
          </p>
        </div>
        <div className="glass-panel" style={{ padding: '0.5rem 1rem', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
          <span style={{ fontSize: '1.25rem', fontFamily: 'monospace', fontWeight: 600, color: 'var(--color-secondary)' }}>{time}</span>
        </div>
      </div>

      {/* Quote Banner */}
      <div style={{ padding: '1rem', background: 'rgba(99, 102, 241, 0.05)', borderLeft: '3px solid var(--color-primary)', borderRadius: '0 var(--radius-sm) var(--radius-sm) 0' }}>
        <p style={{ fontStyle: 'italic', fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
          "{quote.text}"
        </p>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>— {quote.author}</span>
      </div>

      {/* Stats Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        {/* Stat 1: Tasks completion */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: 'var(--radius-md)', color: 'var(--color-primary)' }}>
            <CheckSquare size={24} />
          </div>
          <div>
            <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Tugas Selesai (Tasks)</span>
            <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>
              {completedTasksCount} / {tasksCount}
            </span>
            <div style={{ width: '100px', height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', marginTop: '0.25rem', overflow: 'hidden' }}>
              <div style={{ width: `${taskPercentage}%`, height: '100%', background: 'var(--color-primary)', transition: 'width 0.5s ease' }}></div>
            </div>
          </div>
        </div>

        {/* Stat 2: Active Habits */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', background: 'rgba(6, 182, 212, 0.1)', borderRadius: 'var(--radius-md)', color: 'var(--color-secondary)' }}>
            <LayoutDashboard size={24} />
          </div>
          <div>
            <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Kebiasaan Aktif (Habits)</span>
            <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>{habitsCount}</span>
            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Membangun konsistensi</span>
          </div>
        </div>

        {/* Stat 3: Best Streak */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', background: 'rgba(217, 70, 239, 0.1)', borderRadius: 'var(--radius-md)', color: 'var(--color-accent)' }}>
            <Flame size={24} />
          </div>
          <div>
            <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Streak Tertinggi</span>
            <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>{maxStreak} <span style={{ fontSize: '0.9rem', fontWeight: 400, color: 'var(--text-muted)' }}>Hari</span></span>
            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Pertahankan streak Anda!</span>
          </div>
        </div>
      </div>
    </div>
  );
};
