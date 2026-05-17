'use client';

import { use, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ArrowLeft, DollarSign, Ticket, Users, TrendingUp } from 'lucide-react';
import Link from 'next/link';

function StatCard({ label, value, icon: Icon }: { label: string; value: string; icon: any }) {
  return (
    <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-400">{label}</span>
        <Icon className="h-3.5 w-3.5 text-gray-600" />
      </div>
      <p className="text-xl font-bold text-white">{value}</p>
    </div>
  );
}

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const qc = useQueryClient();
  const [payoutMsg, setPayoutMsg] = useState('');

  const { data: eventData } = useQuery({
    queryKey: ['event', id],
    queryFn: () => api.get(`/events/${id}`).then((r) => r.data.data),
  });

  const { data: analyticsData } = useQuery({
    queryKey: ['analytics', id],
    queryFn: () => api.get(`/organiser/events/${id}/analytics`).then((r) => r.data.data),
  });

  const publishMutation = useMutation({
    mutationFn: () => api.patch(`/events/${id}`, { status: 'LIVE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['event', id] }),
  });

  const payoutMutation = useMutation({
    mutationFn: () => api.post(`/organiser/events/${id}/request-payout`),
    onSuccess: (res) => setPayoutMsg(`Payout of GHC ${res.data.data?.netPayout?.toFixed(2)} requested.`),
    onError: (err: any) => setPayoutMsg(err.response?.data?.message ?? 'Payout request failed'),
  });

  const event = eventData;
  const analytics = analyticsData;

  if (!event) return <div className="p-8 text-gray-500 text-sm">Loading…</div>;

  const salesByHour: any[] = analytics?.salesByHour ?? [];
  const repeatAttendees = analytics?.repeatAttendees;
  const topReferrals: any[] = analytics?.topReferralCodes ?? [];

  return (
    <div className="p-8 max-w-4xl">
      {/* Header */}
      <div className="mb-6">
        <Link href="/dashboard/events" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-white mb-4">
          <ArrowLeft className="h-3.5 w-3.5" /> All Events
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">{event.title}</h1>
            <p className="text-sm text-gray-400 mt-1">
              {event.venue} · {new Date(event.startAt).toLocaleDateString('en-GH', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {event.status === 'DRAFT' && (
              <Button onClick={() => publishMutation.mutate()} disabled={publishMutation.isPending}
                className="bg-green-600 hover:bg-green-700 text-white text-sm">
                {publishMutation.isPending ? 'Publishing…' : 'Publish'}
              </Button>
            )}
            {event.status === 'PAST' && !payoutMsg && (
              <Button onClick={() => payoutMutation.mutate()} disabled={payoutMutation.isPending}
                className="bg-orange-500 hover:bg-orange-600 text-white text-sm">
                {payoutMutation.isPending ? 'Requesting…' : 'Request Payout'}
              </Button>
            )}
            {payoutMsg && <p className="text-sm text-green-400">{payoutMsg}</p>}
          </div>
        </div>
      </div>

      {/* Stats row */}
      {analytics && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          <StatCard label="Tickets Sold" value={String(analytics.ticketsSold ?? 0)} icon={Ticket} />
          <StatCard label="Gross Revenue" value={`GHC ${(analytics.grossRevenue ?? 0).toLocaleString()}`} icon={DollarSign} />
          <StatCard label="Unique Buyers" value={String(analytics.uniqueBuyers ?? 0)} icon={Users} />
          <StatCard label="Avg Rating" value={event.averageRating ? `${event.averageRating.toFixed(1)} / 5` : '—'} icon={TrendingUp} />
        </div>
      )}

      {/* Ticket types */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 mb-6">
        <div className="px-5 py-4 border-b border-gray-800">
          <h2 className="font-semibold text-white text-sm">Ticket Types</h2>
        </div>
        {(event.ticketTypes ?? []).length === 0 ? (
          <p className="px-5 py-6 text-sm text-gray-500">No ticket types yet.</p>
        ) : (
          <div className="divide-y divide-gray-800">
            {event.ticketTypes.map((tt: any) => {
              const pct = tt.capacity > 0 ? Math.round((tt.sold / tt.capacity) * 100) : 0;
              return (
                <div key={tt.id} className="px-5 py-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-white">{tt.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">GHC {tt.currentPrice ?? tt.price}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-white">{tt.sold} / {tt.capacity}</p>
                    <div className="w-24 bg-gray-800 rounded-full h-1 mt-1 ml-auto">
                      <div className="h-1 rounded-full bg-orange-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Sales by hour chart */}
      {salesByHour.length > 0 && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 mb-6 p-5">
          <h2 className="font-semibold text-white text-sm mb-4">Sales by Hour</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={salesByHour} barSize={8}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
              <XAxis dataKey="hour" tick={{ fill: '#6b7280', fontSize: 11 }} tickLine={false} axisLine={false}
                tickFormatter={(h) => `${h}:00`} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: '#111827', border: '1px solid #1f2937', borderRadius: 8 }}
                labelStyle={{ color: '#9ca3af' }}
                itemStyle={{ color: '#f97316' }}
                formatter={(v: any) => [`${v} tickets`, 'Sold']}
                labelFormatter={(h) => `${h}:00`}
              />
              <Bar dataKey="orders" fill="#f97316" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Repeat attendees */}
      {repeatAttendees && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 mb-6 p-5">
          <h2 className="font-semibold text-white text-sm mb-3">Audience</h2>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-xl font-bold text-white">{repeatAttendees.total}</p>
              <p className="text-xs text-gray-500 mt-0.5">Total buyers</p>
            </div>
            <div>
              <p className="text-xl font-bold text-green-400">{repeatAttendees.repeat}</p>
              <p className="text-xs text-gray-500 mt-0.5">Repeat attendees</p>
            </div>
            <div>
              <p className="text-xl font-bold text-blue-400">{repeatAttendees.repeatPct?.toFixed(0)}%</p>
              <p className="text-xs text-gray-500 mt-0.5">Loyalty rate</p>
            </div>
          </div>
        </div>
      )}

      {/* Top referral codes */}
      {topReferrals.length > 0 && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <h2 className="font-semibold text-white text-sm mb-3">Top Referral Codes</h2>
          <div className="space-y-2">
            {topReferrals.map((ref: any) => (
              <div key={ref.code} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0">
                <span className="text-sm font-mono text-orange-400">{ref.code}</span>
                <div className="flex gap-6 text-sm text-gray-400">
                  <span>{ref.conversions} sales</span>
                  <span>GHC {(ref.revenue ?? 0).toLocaleString()}</span>
                  <span className="text-yellow-400">GHC {(ref.commissionOwed ?? 0).toFixed(2)} owed</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
