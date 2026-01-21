import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Package, DollarSign, XCircle, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';

export default function MyOrders() {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelDialog, setCancelDialog] = useState({ open: false, orderId: null });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const q = query(
        collection(db, 'orders'),
        where('userId', '==', currentUser.uid)
      );
      const snapshot = await getDocs(q);
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      // Sort by creation date (newest first)
      ordersData.sort((a, b) => b.createdAt?.toDate() - a.createdAt?.toDate());
      setOrders(ordersData);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: 'cancelled',
        cancelledAt: new Date()
      });
      
      toast.success('Order cancelled successfully');
      fetchOrders();
      setCancelDialog({ open: false, orderId: null });
    } catch (error) {
      console.error('Error cancelling order:', error);
      toast.error('Failed to cancel order');
    }
  };

  // Pagination logic
  const totalPages = Math.ceil(orders.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentOrders = orders.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Skeleton className="h-8 w-64 mb-8" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold mb-8 dark:text-white">My Orders</h1>

      {orders.length > 0 ? (
        <>
          <div className="space-y-4">
            {currentOrders.map((order) => (
              <Card key={order.id} className="dark:bg-gray-800">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="dark:text-white">{order.productTitle}</CardTitle>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Ordered on {order.createdAt?.toDate().toLocaleDateString()}
                      </p>
                    </div>
                    <Badge
                      variant={
                        order.status === 'confirmed'
                          ? 'default'
                          : order.status === 'cancelled'
                          ? 'destructive'
                          : 'secondary'
                      }
                    >
                      {order.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <Package className="w-4 h-4" />
                      <span className="text-sm">
                        Quantity: {order.quantity}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <DollarSign className="w-4 h-4" />
                      <span className="text-sm font-semibold">
                        ${order.totalCost}
                      </span>
                    </div>
                    <div>
                      {order.status === 'confirmed' && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() =>
                            setCancelDialog({ open: true, orderId: order.id })
                          }
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Cancel Order
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  {order.shippingAddress && (
                    <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-gray-600 dark:text-gray-400 mt-1" />
                        <div className="text-sm text-gray-600 dark:text-gray-300">
                          <p className="font-medium mb-1">Shipping Address:</p>
                          <p>{order.shippingAddress.address}</p>
                          <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                          <p>Phone: {order.shippingAddress.phone}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-4 py-2 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 dark:border-gray-700 dark:text-white transition"
              >
                Previous
              </button>
              {[...Array(totalPages)].map((_, index) => (
                <button
                  key={index + 1}
                  onClick={() => handlePageChange(index + 1)}
                  className={`px-4 py-2 border rounded-md transition ${
                    currentPage === index + 1
                      ? 'bg-primary text-white border-primary'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-800 dark:border-gray-700 dark:text-white'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-4 py-2 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 dark:border-gray-700 dark:text-white transition"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <Card className="dark:bg-gray-800">
          <CardContent className="p-12 text-center">
            <p className="text-gray-500 dark:text-gray-400 text-lg mb-4">No orders yet</p>
            <p className="text-gray-400 dark:text-gray-500 mb-6">
              Start shopping and find amazing products!
            </p>
            <Button onClick={() => (window.location.href = '/products')}>
              Browse Products
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Cancel Confirmation Dialog */}
      <Dialog
        open={cancelDialog.open}
        onOpenChange={(open) =>
          setCancelDialog({ ...cancelDialog, open })
        }
      >
        <DialogContent className="dark:bg-gray-800">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Cancel Order</DialogTitle>
            <DialogDescription className="dark:text-gray-400">
              Are you sure you want to cancel this order? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setCancelDialog({ open: false, orderId: null })}
            >
              Keep Order
            </Button>
            <Button
              variant="destructive"
              onClick={() => handleCancelOrder(cancelDialog.orderId)}
            >
              Yes, Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

