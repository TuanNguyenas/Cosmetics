import { useEffect, useState } from 'react';
import { api } from '../../api/axios.js';
import AdminHeader from '../../components/Admin/Header.jsx';
import AdminSidebar from '../../components/Admin/Sidebar.jsx';
import icon from '../../../public/icon.png';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);
// setLocalStorageItem('page', 'dashboard');
const StatCard = ({ title, value }) => (
  <div className="bg-white rounded-lg p-6 shadow flex items-center justify-between">
    <div>
      <div className="text-sm text-gray-500">{title}</div>
      <div className="text-2xl font-bold mt-2">{value}</div>
    </div>
    <img 
      src={icon} 
      alt="Icon" 
      className="w-10 h-10 object-contain" 
    />
  </div>
);

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchDashboardData = async () => {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      
      const response = await api.get('/admin/dashboard', { params });
      setData(response.data);
    } catch (err) {
      console.error('Error fetching dashboard:', err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  const months = Array.from({ length: 12 }, (_, i) => new Date(0, i).toLocaleString('default', { month: 'short' }));

  const revenueData = {
    labels: months,
    datasets: [
      {
        label: 'Revenue',
        data: data.monthlyRevenue.map(v => Number(v || 0)),
        backgroundColor: '#FF6289',
        
      },
    ],
  };

  const ordersData = {
    labels: months,
    datasets: [
      {
        label: 'Orders',
        data: data.monthlyOrders.map(v => Number(v || 0)),
        fill: true,
        backgroundColor: 'rgba(245, 159, 184, 0.25)',
        borderColor: 'rgba(245, 159, 184, 1)',
        tension: 0.3,
      },
    ],
  };

  const handleExport = async (format) => {
    try {
      const params = { format };
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get('/admin/reports/export', {
        params,
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `dashboard_report_${new Date().getTime()}.${format === 'pdf' ? 'pdf' : 'xlsx'}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error(`Error exporting ${format}:`, error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar />
      <div className="flex-1">
        <AdminHeader />
        <main className="p-6 max-w-7xl mx-auto" style={{backgroundColor: '#FFD7D8'}}>

          {/* Date Filters & Export Buttons */}
          <div className="bg-white p-4 rounded-lg shadow mb-6">
            <div className="flex flex-wrap gap-4 items-end">
              <div>
                <label className="block text-sm font-medium mb-1">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="border rounded px-3 py-2"
                />
              </div>
              <button
                onClick={fetchDashboardData}
                className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
              >
                Apply Filters
              </button>
              <button
                onClick={() => handleExport('pdf')}
                className="bg-red-600 text-white px-6 py-2 rounded hover:bg-red-700"
              >
                Export PDF
              </button>
              <button
                onClick={() => handleExport('excel')}
                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
              >
                Export Excel
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 mb-6">
            <StatCard title="Total Orders" value={data.totalOrders} />
            <StatCard title="Total Registered Customers" value={data.totalCustomers} />
            <StatCard title="Revenue Today" value={`$ ${data.revenueToday}`} />
          </div>

          {/* Customer Statistics */}
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <h2 className="text-lg font-semibold mb-4">Customer Statistics</h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded">
                <div className="text-3xl font-bold text-blue-600">
                  {data.customerStats?.totalCustomers || 0}
                </div>
                <div className="text-sm text-gray-600 mt-1">Total Customers</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded">
                <div className="text-3xl font-bold text-green-600">
                  {data.customerStats?.newCustomersThisMonth || 0}
                </div>
                <div className="text-sm text-gray-600 mt-1">New This Month</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded">
                <div className="text-3xl font-bold text-purple-600">
                  {data.customerStats?.activeCustomers || 0}
                </div>
                <div className="text-sm text-gray-600 mt-1">Active Customers</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-lg p-6 shadow">
              <h2 className="text-lg font-semibold mb-4">Monthly Revenue Overview</h2>
              <div className="h-72">
                <Bar data={revenueData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
              </div>
            </div>

            <div className="bg-white rounded-lg p-6 shadow">
              <h2 className="text-lg font-semibold mb-4">Monthly Order Overview</h2>
              <div className="h-72">
                <Line data={ordersData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
              </div>
            </div>
          </div>

          {/* Top Products Table */}
          {data.topProducts && data.topProducts.length > 0 && (
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold mb-4">Top 10 Products by Revenue</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Rank</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Product Name</th>
                      <th className="px-4 py-3 text-right text-sm font-semibold">Quantity Sold</th>
                      <th className="px-4 py-3 text-right text-sm font-semibold">Total Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {data.topProducts.map((product, index) => (
                      <tr key={product.productId} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm">{index + 1}</td>
                        <td className="px-4 py-3 text-sm font-medium">{product.productName}</td>
                        <td className="px-4 py-3 text-sm text-right">{product.totalQuantitySold}</td>
                        <td className="px-4 py-3 text-sm text-right">
                          $ {product.totalRevenue.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}