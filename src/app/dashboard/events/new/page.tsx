'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function NewEventPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    venue: '',
    city: 'Kumasi',
    category: 'CONCERT',
    startAt: '',
    endAt: '',
  });

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/events', {
        ...form,
        startAt: new Date(form.startAt).toISOString(),
        endAt: new Date(form.endAt).toISOString(),
      });
      router.push(`/dashboard/events/${data.data.id}`);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to create event');
    } finally {
      setLoading(false);
    }
  }

  const categories = ['CONCERT', 'CLUB_NIGHT', 'FESTIVAL', 'COMEDY', 'SPORTS', 'CONFERENCE', 'OTHER'];

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Create Event</h1>
        <p className="text-sm text-gray-400 mt-1">Fill in the details — you can edit everything before going live.</p>
      </div>

      <form onSubmit={submit} className="space-y-6">
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 space-y-4">
          <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Basic Info</h2>

          <div className="space-y-2">
            <Label className="text-gray-300">Title</Label>
            <Input value={form.title} onChange={(e) => set('title', e.target.value)}
              placeholder="e.g. Piano World Vol. 8" required
              className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500" />
          </div>

          <div className="space-y-2">
            <Label className="text-gray-300">Description</Label>
            <Textarea value={form.description} onChange={(e) => set('description', e.target.value)}
              placeholder="Tell people what to expect…" rows={3}
              className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 resize-none" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-gray-300">Category</Label>
              <select value={form.category} onChange={(e) => set('category', e.target.value)}
                className="w-full rounded-md bg-gray-800 border border-gray-700 text-white px-3 py-2 text-sm">
                {categories.map((c) => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label className="text-gray-300">City</Label>
              <select value={form.city} onChange={(e) => set('city', e.target.value)}
                className="w-full rounded-md bg-gray-800 border border-gray-700 text-white px-3 py-2 text-sm">
                {['Kumasi', 'Accra', 'Takoradi', 'Cape Coast', 'Tamale'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 space-y-4">
          <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Venue & Time</h2>

          <div className="space-y-2">
            <Label className="text-gray-300">Venue</Label>
            <Input value={form.venue} onChange={(e) => set('venue', e.target.value)}
              placeholder="e.g. Accra Sports Stadium" required
              className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-gray-300">Start date & time</Label>
              <Input type="datetime-local" value={form.startAt} onChange={(e) => set('startAt', e.target.value)} required
                className="bg-gray-800 border-gray-700 text-white" />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-300">End date & time</Label>
              <Input type="datetime-local" value={form.endAt} onChange={(e) => set('endAt', e.target.value)} required
                className="bg-gray-800 border-gray-700 text-white" />
            </div>
          </div>
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <div className="flex gap-3">
          <Button type="submit" disabled={loading} className="bg-orange-500 hover:bg-orange-600 text-white">
            {loading ? 'Creating…' : 'Create Event'}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}
            className="border-gray-700 text-gray-300 hover:bg-gray-800">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
