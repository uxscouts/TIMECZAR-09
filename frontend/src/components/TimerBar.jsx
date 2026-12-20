import { useState, useEffect, useCallback } from 'react';

const POMODORO_SECONDS = 25 * 60; // 1500 seconds

export default function TimerBar({ userId = 1001, onSessionComplete }) {
  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(POMODORO_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const [endTime, setEndTime] = useState(null);

  // Load categories for the dropdown
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`/api/category/getcategories.php?userid=${userId}`);
        const data = await res.json();
        if (data.ok) {
          setCategories(data.mysql);
        }
      } catch (err) {
        console.error('Failed to load timer categories', err);
      }
    };
    fetchCategories();
  }, [userId]);

  // 1. Define handleComplete BEFORE the useEffect that uses it
  const handleComplete = useCallback(async () => {
    alert('Pomodoro complete!');

    try {
      await fetch('/api/tomato/createtomato.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userid: userId,
          categoryid: selectedCategoryId ? Number(selectedCategoryId) : null,
        }),
      });
      if (onSessionComplete) onSessionComplete();
    } catch (err) {
      console.error('Failed to save pomodoro', err);
    }

    setSecondsLeft(POMODORO_SECONDS);
  }, [userId, selectedCategoryId, onSessionComplete]);

  // 2. Accurate countdown loop using target end timestamp
  useEffect(() => {
    if (!isRunning || !endTime) return;

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      setSecondsLeft(remaining);

      if (remaining === 0) {
        setIsRunning(false);
        setEndTime(null);
        handleComplete();
      }
    }, 250);

    return () => clearInterval(interval);
  }, [isRunning, endTime, handleComplete]);

  const handleStart = () => {
    setEndTime(Date.now() + secondsLeft * 1000);
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
    setEndTime(null);
  };

  const handleReset = () => {
    setIsRunning(false);
    setEndTime(null);
    setSecondsLeft(POMODORO_SECONDS);
  };

  // Format MM:SS
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <header
      style={{
        height: '40px',
        backgroundColor: '#1e1e2f',
        color: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1rem',
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        fontSize: '14px',
      }}
    >
      {/* Left: Category Picker */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span>🍅</span>
        <select
          value={selectedCategoryId}
          onChange={(e) => setSelectedCategoryId(e.target.value)}
          disabled={isRunning}
          style={{ height: '26px', fontSize: '13px', borderRadius: '4px' }}
        >
          <option value="">Uncategorized</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Center: Countdown Clock */}
      <div style={{ fontWeight: 'bold', fontSize: '16px', fontFamily: 'monospace' }}>
        {minutes}:{seconds}
      </div>

      {/* Right: Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        {!isRunning ? (
          <button onClick={handleStart} style={{ height: '26px', cursor: 'pointer' }}>
            Start
          </button>
        ) : (
          <button onClick={handlePause} style={{ height: '26px', cursor: 'pointer' }}>
            Pause
          </button>
        )}
        <button onClick={handleReset} style={{ height: '26px', cursor: 'pointer' }}>
          Reset
        </button>
      </div>
    </header>
  );
}
