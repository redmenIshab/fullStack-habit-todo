"use client";
import { useEffect, useState } from "react";

type Habit = { id: string; title: string; doneToday: boolean; userId: string };

export default function Page() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [title, setTitle] = useState("");
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/habits");
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setHabits(data);

      // TODO: create a getUser and set a context for user ID
      if (data && data.length > 0) setUserId(data[0]?.userId);
      setError(null);
    } catch (e: any) {
      setError(e.message ?? "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addHabit() {
    const t = title.trim();
    if (!t) return;

    setLoading(true);
    const optimistic = [
      ...habits,
      { id: "tmp-" + Date.now(), title: t, doneToday: false, userId },
    ];

    setHabits(optimistic);
    setTitle("");
    try {
      const res = await fetch("/api/habits", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: t, userId }),
      });
      if (!res.ok) {
        setError("Failed to add habit");
        load();
        return;
      }
    } catch (err: any) {
      setError(err);
    } finally {
      load();
    }
  }

  async function toggle(id: string) {
    const idx = habits.findIndex((h) => h.id === id);
    if (idx >= 0) {
      const copy = [...habits];
      copy[idx] = { ...copy[idx], doneToday: !copy[idx].doneToday };
      setHabits(copy);
    }
    const res = await fetch(`/api/habits/${id}/toggle`, { method: "PATCH" });
    if (!res.ok) {
      setError("Toggle failed");
      load();
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Mini Habits</h1>
        <p className="row">
          <input
            placeholder="Add a habit..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button onClick={addHabit}>Add</button>
          <button onClick={load}>Refresh</button>
        </p>
        {loading && <div className="loader" />}
        {error && <p className="error">{error}</p>}
        <ul>
          {habits.map((h) => (
            <li
              key={h.id}
              className="row"
              style={{ justifyContent: "space-between", padding: "8px 0" }}
            >
              <span >{h.title}</span>
              <span className="row" style={{ gap: 12 }}>
                <span className="badge">
                  {h.doneToday ? "✅ Done today" : "❌ Not yet"}
                </span>
                <button onClick={() => toggle(h.id)}>Toggle</button>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
