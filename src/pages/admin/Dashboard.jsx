import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { 
  Package, 
  Tag, 
  ShoppingCart, 
  DollarSign, 
  FileText, 
  Image 
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalCategories: 0,
    totalAnnouncements: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [productsSnap, ordersSnap, categoriesSnap, announcementsSnap] = await Promise.all([
        getDocs(collection(db, 'products')),
        getDocs(collection(db, 'orders')),
        getDocs(collection(db, 'categories')),
        getDocs(collection(db, 'announcements'))
      ]);

      const orders = ordersSnap.docs.map(doc => doc.data());
      const totalRevenue = orders
        .filter(o => o.status === 'confirmed')
        .reduce((sum, o) => sum + (o.totalCost || 0), 0);

      setStats({
        totalProducts: productsSnap.size,
        totalOrders: ordersSnap.size,
        totalRevenue: totalRevenue,
        totalCategories: categoriesSnap.size,
        totalAnnouncements: announcementsSnap.size
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const adminCards = [
    {
      title: 'Manage Products',
      description: 'Create, edit, and delete products',
      icon: Package,
      link: '/admin/products',
      color: 'text-blue-600 bg-blue-100'
    },
    {
      title: 'Manage Categories',
      description: 'Add and manage product categories',
      icon: Tag,
      link: '/admin/categories',
      color: 'text-green-600 bg-green-100'
    },
    {
      title: 'Manage Announcements',
      description: 'Post store announcements and updates',
      icon: FileText,
      link: '/admin/announcements',
      color: 'text-purple-600 bg-purple-100'
    },
    {
      title: 'Manage Orders',
      description: 'View and manage customer orders',
      icon: ShoppingCart,
      link: '/admin/orders',
      color: 'text-indigo-600 bg-indigo-100'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-4xl font-bold mb-10 dark:text-white">Admin Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Total Products
            </CardTitle>
            <Package className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold dark:text-white">{stats.totalProducts}</div>
          </CardContent>
        </Card>

        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Total Orders
            </CardTitle>
            <ShoppingCart className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold dark:text-white">{stats.totalOrders}</div>
          </CardContent>
        </Card>

        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Total Revenue
            </CardTitle>
            <DollarSign className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold dark:text-white">${stats.totalRevenue}</div>
          </CardContent>
        </Card>

        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Categories
            </CardTitle>
            <Tag className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold dark:text-white">{stats.totalCategories}</div>
          </CardContent>
        </Card>
      </div>

      {/* Admin Actions */}
      <div>
        <h2 className="text-2xl font-bold mb-8 dark:text-white">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {adminCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link key={card.link} to={card.link}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full dark:bg-gray-800 dark:border-gray-700">
                  <CardContent className="p-8">
                    <div className={`w-14 h-14 rounded-lg ${card.color} dark:opacity-90 flex items-center justify-center mb-6`}>
                      <Icon className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2 dark:text-white">{card.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{card.description}</p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

