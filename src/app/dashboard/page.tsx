'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import api from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Ticket, CalendarDays, DollarSign, ArrowRight } from 'lucide-react';

function StatCard({ label, value, sub, icon: Icon }: { label: string; value: string; sub?: string; icon: any }) {
  return (
    <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-400">{label}</span>
        <Icon className="h-4 w-4 text-gray-600" />
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
    </div>
  );
}

function statusColor(status: string) {
  const map: Record<string, string> = {
    LIVE: 'bg-green-500/10 text-green-400 border-green-500/20',
    DRAFT: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
    PAST: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    CANCELLED: 'bg-red-500/10 text-red-400 border-red-500/20',
  };
  return map[status] ?? 'bg-gray-500/10 text-gray-400';
}

export default function DashboardOverview() {
  const { data: eventsData } = useQuery({
    queryKey: ['my-events'],
    queryFn: () => api.get('/organiser/events').then((r) => r.data.data),
  });

  const events: any[] = eventsData ?? [];
  const live = events.filter((e) => e.status === 'LIVE');
  const totalRevenue = events.reduce((sum, e) => sum + (e.totalRevenue ?? 0), 0);
  const totalTickets = events.reduce((sum, e) => sum + (e.ticketsSold ?? 0), 0);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Overview</h1>
        <p className="text-sm text-gray-400 mt-1">Your TicketX organiser dashboard</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Events" value={String(events.length)} icon={CalendarDays} />
        <StatCard label="Live Now" value={String(live.length)} icon={TrendingUp} />
        <StatCard label="Tickets Sold" value={String(totalTickets)} icon={Ticket} />
        <StatCard label="Gross Revenue" value={`GHC ${totalRevenue.toLocaleString()}`} sub="before fees" icon={DollarSign} />
      </div>

      <div className="bg-gray-900 rounded-xl border border-gray-800">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          <h2 className="font-semibold text-white">Recent Events</h2>
          <Link href="/dashboard/events" className="flex items-center gap-1 text-sm text-orange-400 hover:text-orange-300">
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {events.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-gray-500 text-sm">No events yet.</p>
            <Link href="/dashboard/events/new" className="mt-3 inline-block text-sm text-orange-400 hover:underline">
              Create your first event
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-800">
            {events.slice(0, 5).map((event: any) => (
              <Link key={event.id} href={`/dashboard/events/${event.id}`} className="flex items-center justify-between px-6 py-4 hover:bg-gray-800/50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-white">{event.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{event.venue} · {new Date(event.startAt).toLocaleDateString('en-GH', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-300">{event.ticketsSold ?? 0} sold</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${statusColor(event.status)}`}>{event.status}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
