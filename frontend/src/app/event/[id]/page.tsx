/* eslint-disable @next/next/no-html-link-for-pages */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useEffect, useState, useCallback } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

type Attendee = { id: number; name: string; email: string; created_at: string; };
type EventType = {
  id: number;
  name: string;
  location: string;
  start_time: string;
  end_time: string;
  max_capacity: number;
  registered_count: number;
};

export default function EventPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const [event, setEvent] = useState<EventType | null>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [page, setPage] = useState(1);
  const [perPage] = useState(5);
  const [form, setForm] = useState({ name: '', email: '' });
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';

  const fetchEvent = useCallback(async () => {
    try {
      // fetch all events and pick this one (simple approach)
      const res = await fetch(`${API}/events?tz=${encodeURIComponent(tz)}`);
      const list = await res.json();
      const e = list.find((it: any) => String(it.id) === String(id));
      setEvent(e || null);
    } catch (e) {
      console.error(e);
    }
  }, [id, tz]);

  const fetchAttendees = useCallback(async () => {
    try {
      const res = await fetch(`${API}/events/${id}/attendees?per_page=${perPage}&page=${page}`);
      const json = await res.json();
      setAttendees(json.data || []);
    } catch (e) {
      console.error(e);
    }
  }, [id, page, perPage]);

  useEffect(() => {
    void fetchEvent();
    void fetchAttendees();
  }, [fetchAttendees, fetchEvent, page]);

  async function register(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch(`${API}/events/${id}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        alert('Error: ' + 'Registration failed');
        return;
      }
      setForm({ name: '', email: '' });
      void fetchEvent();
      void fetchAttendees();
    } catch (err) {
      console.error(err);
      alert('Registration failed');
    }
  }

  return (
    <main className="container mx-auto p-6">
      <a href="/" className="text-blue-600 underline">← Back</a>
      <h1 className="text-2xl font-bold mt-4">{event?.name || 'Event'}</h1>
      <p className="text-gray-600">{event?.location}</p>
      <p className="text-sm my-2">
        {event ? `${new Date(event.start_time).toLocaleString()} — ${new Date(event.end_time).toLocaleString()}` : ''}
      </p>
      <p className="mb-4">Registered: {event?.registered_count}/{event?.max_capacity}</p>

      <section className="mb-6 bg-white p-4 rounded shadow">
        <h3 className="font-semibold mb-2">Register</h3>
        <form onSubmit={register} className="grid gap-2">
          <input className="p-2 border rounded" required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="p-2 border rounded" required placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <button className="px-3 py-2 bg-blue-600 text-white rounded">Register</button>
        </form>
      </section>

      <section className="bg-white p-4 rounded shadow">
        <h3 className="font-semibold mb-2">Attendees</h3>
        {attendees.length === 0 && <p>No attendees yet</p>}
        <ul>
          {attendees.map(a => (
            <li key={a.id} className="border-b py-2">
              <div className="font-medium">{a.name}</div>
              <div className="text-sm text-gray-600">{a.email}</div>
              <div className="text-xs text-gray-500">{new Date(a.created_at).toLocaleString()}</div>
            </li>
          ))}
        </ul>

        <div className="mt-3 flex gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} className="px-3 py-1 bg-gray-200 rounded">Prev</button>
          <div className="px-3 py-1 bg-gray-50 rounded">Page {page}</div>
          <button onClick={() => setPage(p => p + 1)} className="px-3 py-1 bg-gray-200 rounded">Next</button>
        </div>
      </section>
    </main>
  );
}
