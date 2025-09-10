'use client'

import { useState, useEffect, useCallback } from 'react';
import axios, { AxiosError } from 'axios';

interface ErrorResponseData { message?: string; }

type EventType = {
  id: number;
  name: string;
  location: string;
  start_time: string;
  end_time: string;
  max_capacity: number;
  registered_count: number;
};

const API = process.env.NEXT_PUBLIC_API_URL!;

export default function Home() {
  const [events, setEvents] = useState<EventType[]>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    location: '',
    start_time: '',
    end_time: '',
    max_capacity: 10,
  });
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/events?tz=${encodeURIComponent(tz)}`);
      const data = res.data;
      console.log('events data', data);
      setEvents(data);
    } catch (e) {
      console.error(e);
      alert('Failed to fetch events.');
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [API, tz, setEvents, setLoading]);

  useEffect(() => {
    void fetchEvents();
  }, [fetchEvents]);

  const createEvent = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('form values', form);
    try {
      const res = await axios.post(`${API}/events`, form, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      if (res.status !== 201) {
        // Axios throws an error for non-2xx status codes by default,
        // so this block might only be hit for custom backend responses.
        const err = res.data;
        console.error(err);
        alert('Error: ' + 'Failed to create an Event');
        return;
      }
      console.log('Event is created', res);
      setForm({ name: '', location: '', start_time: '', end_time: '', max_capacity: 10 });
      await fetchEvents();
    } catch (err: unknown) {
      console.error(err);
      const axiosError = err as AxiosError;
      const errorData = axiosError.response?.data as ErrorResponseData;
      console.error('Error creating event', errorData);
      alert('Error: ' + 'Failed to create an Event');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, API, fetchEvents]);

  return (
    <main className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">Events</h1>

      <section className="mb-8">
        <form onSubmit={(e) => { void createEvent(e) }} className="bg-white p-4 rounded shadow">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              placeholder="Event name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="p-2 border rounded"
              required
            />
            <input
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="p-2 border rounded"
              required
            />
            <input
              placeholder="Start time (ISO or 'YYYY-MM-DD HH:MM' assumed IST)"
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
              className="p-2 border rounded col-span-1 md:col-span-2"
              required
            />
            <input
              placeholder="End time (ISO or 'YYYY-MM-DD HH:MM')"
              value={form.end_time}
              onChange={(e) => setForm({ ...form, end_time: e.target.value })}
              className="p-2 border rounded col-span-1 md:col-span-2"
              required
            />
            <input
              type="number"
              min={1}
              placeholder="Max capacity"
              value={form.max_capacity}
              onChange={(e) => setForm({ ...form, max_capacity: Number(e.target.value) })}
              className="p-2 border rounded"
              required
            />
          </div>
          <div className="mt-3">
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Create Event</button>
          </div>
        </form>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-2">Upcoming events (times in your timezone: {tz})</h2>
        {loading ? <p>Loading...</p> : null}
        <div className="grid gap-4">
          {events.map((ev) => (
            <div key={ev.id} className="bg-white p-4 rounded shadow flex justify-between items-center">
              <div>
                <div className="text-lg font-bold">{ev.name}</div>
                <div className="text-sm text-gray-600">{ev.location}</div>
                <div className="text-sm">
                  {new Date(ev.start_time).toLocaleString()} — {new Date(ev.end_time).toLocaleString()}
                </div>
                <div className="text-sm text-gray-700">
                  {ev.registered_count}/{ev.max_capacity} registered
                </div>
              </div>
              <div>
                <a
                  href={`/event/${ev.id}`}
                  className="px-3 py-2 bg-green-600 text-white rounded"
                >
                  Details
                </a>
              </div>
            </div>
          ))}
          {events.length === 0 && !loading && <p>No upcoming events.</p>}
        </div>
      </section>
    </main>
  );
}
