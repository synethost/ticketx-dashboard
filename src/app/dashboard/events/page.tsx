'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import api from '@/lib/api';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

function statusColor(status: string) {
  const map: Record<string, string> = {
    LIVE: 'bg-green-500/10 text-green-400 border-green-500/20',
    DRAFT: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
    PAST: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    CANCELLED: 'bg-red-500/10 text-red-400 border-red-500/20',
  };
  return map[status] ?? 'bg-gray-500/10 text-gray-400';
}

export default function EventsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['my-events'],
    queryFn: () => api.get('/organiser/events').then((r) => r.data.data),
  });

  const events: any[] = data ?? [];

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">My Events</h1>
          <p className="text-sm text-gray-400 mt-1">{events.length} event{events.length !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/dashboard/events/new">
          <Button className="bg-orange-500 hover:bg-orange-600 text-white gap-2">
            <PlusCircle className="h-4 w-4" /> New Event
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-gray-500 text-sm">Loading…</div>
      ) : events.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500 text-sm">No events yet.</p>
          <Link href="/dashboard/events/new" className="mt-3 inline-block text-sm text-orange-400 hover:underline">
            Create your first event
          </Link>
        </div>
      ) : (
        <div className="bg-gray-900 rounded-xl border border-gray-800 divide-y divide-gray-800">
          {events.map((event: any) => (
            <Link
              key={event.id}
              href={`/dashboard/events/${event.id}`}
              className="flex items-center justify-between px-6 py-4 hover:bg-gray-800/50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{event.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {event.venue} · {new Date(event.startAt).toLocaleDateString('en-GH', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>
              <div className="flex items-center gap-6 ml-4">
                <div className="text-right">
                  <p className="text-sm text-white font-medium">{event.ticketsSold ?? 0} sold</p>
                  <p className="text-xs text-gray-500">GHC {(event.totalRevenue ?? 0).toLocaleString()}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full border ${statusColor(event.status)}`}>
                  {event.status}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
