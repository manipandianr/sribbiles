import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Gem,
  ShoppingBag,
  IndianRupee,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../../api/client';
import { formatINR, formatDate } from '../../utils/formatters';
import DropletLoader from '../../components/common/DropletLoader';

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/overview')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DropletLoader label="Loading dashboard metrics..." />;

  const stats = data?.stats || {};
  const cards = [
    { label: 'Total Products', value: stats.totalProducts || 0, icon: Gem, tone: 'bg-sage-50 text-sage-600' },
    { label: 'Total Orders', value: stats.totalOrders || 0, icon: ShoppingBag, tone: 'bg-gold-100 text-gold-600' },
    { label: 'Total Revenue', value: formatINR(stats.totalRevenue || 0), icon: IndianRupee, tone: 'bg-sage-50 text-sage-600' },
    { label: 'Pending Orders', value: stats.pendingOrders || 0, icon: Clock, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Delivered Orders', value: stats.deliveredOrders || 0, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
    { label: 'Low Stock Alerts', value: stats.lowStockCount || 0, icon: AlertTriangle, tone: 'bg-rose-50 text-rose-600' },
  ];

  const chartData =
    data?.salesChart?.length > 0
      ? data.salesChart
      : [{ date: 'Today', revenue: 0, orders: 0 }];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">Dashboard Overview</h1>
        <p className="text-sm text-ink-muted">Live store summary from your MongoDB database.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="bg-warmwhite rounded-2xl border border-beige p-5 shadow-card3d flex flex-col justify-between gap-3"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.tone}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-ink-muted font-medium">{c.label}</p>
                <p className="text-2xl font-bold text-ink mt-0.5">{c.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart + Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-warmwhite rounded-3xl border border-beige p-6 shadow-card3d">
          <h2 className="font-serif text-2xl font-bold text-ink mb-4">Sales Overview (₹ INR)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="sageGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5F7E66" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#5F7E66" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7DDD0" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6C625B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6C625B' }} />
                <Tooltip
                  formatter={(value) => [formatINR(value), 'Revenue']}
                  contentStyle={{
                    backgroundColor: '#FFFDF9',
                    borderColor: '#E7DDD0',
                    borderRadius: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#5F7E66"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#sageGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-warmwhite rounded-3xl border border-beige p-6 shadow-card3d space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-ink">Low Stock Products</h2>
            <Link to="/admin/pricing-stock" className="text-xs text-sage-600 hover:underline font-medium">
              Update Stock
            </Link>
          </div>
          {(data?.lowStockProducts || []).length === 0 ? (
            <p className="text-sm text-ink-muted">All active products are well stocked.</p>
          ) : (
            <div className="space-y-3">
              {data.lowStockProducts.map((p) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between p-3 rounded-xl bg-ivory border border-beige text-sm"
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-semibold text-ink truncate">{p.name}</p>
                    <p className="text-xs text-ink-soft">{p.sku}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 text-xs font-semibold shrink-0">
                    {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-warmwhite rounded-3xl border border-beige p-6 shadow-card3d">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-2xl font-bold text-ink">Recent Orders</h2>
          <Link to="/admin/orders" className="text-xs text-sage-600 hover:underline font-medium">
            Manage All Orders →
          </Link>
        </div>

        {(data?.recentOrders || []).length === 0 ? (
          <p className="text-sm text-ink-muted py-4">No orders received yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-ink-muted border-b border-beige">
                <tr>
                  <th className="py-3 pr-4">Order #</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige/60">
                {data.recentOrders.map((o) => (
                  <tr key={o._id}>
                    <td className="py-3 pr-4 font-semibold text-ink">{o.orderNumber}</td>
                    <td className="py-3 pr-4 text-ink-muted">{o.shippingAddress?.fullName}</td>
                    <td className="py-3 pr-4 text-ink-muted">{formatDate(o.createdAt)}</td>
                    <td className="py-3 pr-4 text-xs">
                      {o.paymentMethod} ({o.paymentStatus})
                    </td>
                    <td className="py-3 pr-4">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sage-50 text-sage-600">
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="py-3 text-right font-semibold text-ink">{formatINR(o.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
