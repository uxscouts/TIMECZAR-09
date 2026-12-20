import { useState, useEffect, useCallback } from 'react';

const POMODORO_SECONDS = 25 * 60; // 1500 seconds
const TEST_SECONDS = 5;           // 5-second quick test

export default function TimerBar({ userId = 1001, onSessionComplete }) {
  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(POMODORO_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const [endTime, setEndTime] = useState(null);

  // 1. Load categories from /api/category/getcategories.php
  useEffect(() => {
    let ignore = false;

    const fetchCategories = async () => {
      try {
        const res = await fetch(`/api/category/getcategories.php?userid=${userId}`);
        const data = await res.json();
        if (!ignore && data.ok) {
          setCategories(data.categories || []);
        }
      } catch (err) {
        console.error('Failed to load timer categories', err);
      }
    };

    fetchCategories();
    return () => {
      ignore = true;
    };
  }, [userId]);

  // 2. Save completed session to /api/tomato/createtomato.php
  const handleComplete = useCallback(async () => {
    const selectedCat = categories.find(
      (c) => Number(c.id) === Number(selectedCategoryId)
    );
    const defaultTitle = selectedCat
      ? `Timer: ${selectedCat.category_name}`
      : 'Timer Session';

    alert('Pomodoro complete!');

    try {
      const res = await fetch('/api/tomato/createtomato.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userid: Number(userId),
          categoryid: selectedCategoryId ? Number(selectedCategoryId) : null,
          tomato_count: 1,
          duration_mins: 25,
          title: defaultTitle,
          notes: 'Logged automatically from TimerBar',
          keyword_ids: [],
        }),
      });

      const data = await res.json();
      if (data.ok && onSessionComplete) {
        onSessionComplete(data);
      }
    } catch (err) {
      console.error('Failed to save pomodoro', err);
    }

    setSecondsLeft(POMODORO_SECONDS);
  }, [userId, selectedCategoryId, categories, onSessionComplete]);

  // 3. Accurate countdown loop using target end timestamp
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

  const handleQuickTest = () => {
    setSecondsLeft(TEST_SECONDS);
    setEndTime(Date.now() + TEST_SECONDS * 1000);
    setIsRunning(true);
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
        zIndex: 1030,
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
              {cat.favorite ? '★ ' : ''}
              {cat.category_name}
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
        <button
          onClick={handleQuickTest}
          disabled={isRunning}
          title="Run a 5-second test countdown"
          style={{
            height: '26px',
            cursor: isRunning ? 'not-allowed' : 'pointer',
            backgroundColor: '#cd1010',
            color: '#fff',
            border: 'none',
            borderRadius: '3px',
            padding: '0 8px',
            fontSize: '12px',
          }}
        >
          5s Test
        </button>
      </div>
    </header>
  );
}
