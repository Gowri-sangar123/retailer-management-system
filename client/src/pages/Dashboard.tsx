import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/card';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { ShoppingCart, TrendingUp, Package, Truck } from 'lucide-react';
import { formatCurrency, formatNumber } from '@/utils/helpers';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const MetricCard = ({ label, value, change, icon: Icon, color }: any) => (
  <Card className="p-6">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-muted-foreground mb-1">{label}</p>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        <p className={`text-xs mt-2 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          {change >= 0 ? '+' : ''}{change}% from last month
        </p>
      </div>
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </Card>
);

export default function Dashboard() {
  const dashboard = useSelector((state: RootState) => state.dashboard);
  const inventory = useSelector((state: RootState) => state.inventory);

  const lowStockProducts = inventory.products.filter(p => p.stock > 0 && p.stock <= p.lowStockThreshold);

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Page Header */}
          <div>
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Welcome back! Here's your business overview.</p>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              label="Total Orders"
              value={formatNumber(dashboard.metrics.totalOrders)}
              change={12}
              icon={ShoppingCart}
              color="bg-blue-500"
            />
            <MetricCard
              label="Revenue"
              value={formatCurrency(dashboard.metrics.revenue)}
              change={18}
              icon={TrendingUp}
              color="bg-green-500"
            />
            <MetricCard
              label="Active Products"
              value={formatNumber(dashboard.metrics.activeProducts)}
              change={5}
              icon={Package}
              color="bg-purple-500"
            />
            <MetricCard
              label="Pending Deliveries"
              value={formatNumber(dashboard.metrics.pendingDeliveries)}
              change={-3}
              icon={Truck}
              color="bg-orange-500"
            />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Revenue Chart */}
            <Card className="lg:col-span-2 p-6">
              <h2 className="text-lg font-semibold text-foreground mb-4">Revenue Trend</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dashboard.revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={{ fill: '#2563eb', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            {/* Order Status Chart */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-foreground mb-4">Order Status</h2>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={dashboard.orderStatus}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {dashboard.orderStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={['#2563eb', '#10b981', '#f59e0b', '#ef4444'][index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Products */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-foreground mb-4">Top Products</h2>
              <div className="space-y-3">
                {dashboard.topProducts.map(product => (
                  <div key={product.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium text-foreground">{product.name}</p>
                      <p className="text-xs text-muted-foreground">{product.sales} sales</p>
                    </div>
                    <p className="font-semibold text-foreground">{formatCurrency(product.revenue)}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Low Stock Alert */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-foreground mb-4">Low Stock Alert</h2>
              {lowStockProducts.length > 0 ? (
                <div className="space-y-3">
                  {lowStockProducts.map(product => (
                    <div key={product.id} className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg">
                      <div>
                        <p className="font-medium text-foreground">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.stock} units left</p>
                      </div>
                      <span className="text-xs font-semibold text-orange-600 bg-orange-100 px-2 py-1 rounded">
                        Low
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">All products in stock</p>
              )}
            </Card>
          </div>

          {/* Recent Activity */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h2>
            <div className="space-y-3">
              {dashboard.activityLogs.slice(0, 5).map(log => (
                <div key={log.id} className="flex items-start justify-between p-3 border-b border-border last:border-0">
                  <div>
                    <p className="font-medium text-foreground">{log.description}</p>
                    <p className="text-xs text-muted-foreground">by {log.user}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {new Date(log.timestamp).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
