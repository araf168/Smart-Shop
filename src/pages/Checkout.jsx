import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { doc, getDoc, addDoc, collection } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { Package, ShoppingCart, DollarSign, MapPin, Phone } from 'lucide-react';

export default function Checkout() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [quantity, setQuantity] = useState(
    location.state?.quantity || 1
  );
  const [shippingAddress, setShippingAddress] = useState({
    address: '',
    city: '',
    state: '',
    zipCode: '',
    phone: ''
  });

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      const productDoc = await getDoc(doc(db, 'products', productId));
      if (productDoc.exists()) {
        setProduct({ id: productDoc.id, ...productDoc.data() });
      } else {
        toast.error('Product not found');
        navigate('/products');
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    return product ? product.price * quantity : 0;
  };

  const handlePayment = async () => {
    if (!shippingAddress.address || !shippingAddress.city || !shippingAddress.state || !shippingAddress.zipCode || !shippingAddress.phone) {
      toast.error('Please fill in all shipping details');
      return;
    }

    setProcessing(true);

    try {
      // In a real implementation, you would create a Stripe checkout session here
      // For this university project, we'll simulate the payment
      
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Create order in Firestore
      const order = {
        userId: currentUser.uid,
        productId: product.id,
        productTitle: product.title,
        quantity: quantity,
        shippingAddress: shippingAddress,
        totalCost: calculateTotal(),
        status: 'confirmed',
        paymentId: 'test_payment_' + Date.now(), // Mock payment ID
        createdAt: new Date()
      };

      await addDoc(collection(db, 'orders'), order);

      toast.success('Order placed successfully!');
      navigate('/my-orders');
    } catch (error) {
      console.error('Error processing order:', error);
      toast.error('Failed to process order');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <p className="dark:text-white">Loading...</p>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold mb-8 dark:text-white">Complete Your Order</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Checkout Form */}
        <div className="lg:col-span-2">
          <Card className="dark:bg-gray-800">
            <CardHeader>
              <CardTitle className="dark:text-white">Shipping Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="address" className="dark:text-white">Street Address</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="address"
                    type="text"
                    value={shippingAddress.address}
                    onChange={(e) => setShippingAddress({...shippingAddress, address: e.target.value})}
                    className="pl-9 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="123 Main St"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city" className="dark:text-white">City</Label>
                  <Input
                    id="city"
                    type="text"
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({...shippingAddress, city: e.target.value})}
                    className="dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="New York"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="state" className="dark:text-white">State</Label>
                  <Input
                    id="state"
                    type="text"
                    value={shippingAddress.state}
                    onChange={(e) => setShippingAddress({...shippingAddress, state: e.target.value})}
                    className="dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="NY"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="zipCode" className="dark:text-white">ZIP Code</Label>
                <Input
                  id="zipCode"
                  type="text"
                  value={shippingAddress.zipCode}
                  onChange={(e) => setShippingAddress({...shippingAddress, zipCode: e.target.value})}
                  className="dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="10001"
                  required
                />
              </div>

              <div>
                <Label htmlFor="phone" className="dark:text-white">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="phone"
                    type="tel"
                    value={shippingAddress.phone}
                    onChange={(e) => setShippingAddress({...shippingAddress, phone: e.target.value})}
                    className="pl-9 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="(555) 123-4567"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="quantity" className="dark:text-white">Quantity</Label>
                <div className="relative">
                  <Package className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    max={product.stock}
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                    className="pl-9 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    required
                  />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Maximum {product.stock} items available
                </p>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-md">
                <h3 className="font-semibold mb-2 dark:text-white">Payment Information</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  For this demo, payment is simulated. In production, this would redirect 
                  to Stripe checkout with test card: 4242 4242 4242 4242
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div>
          <Card className="dark:bg-gray-800">
            <CardHeader>
              <CardTitle className="dark:text-white">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2 dark:text-white">{product.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{product.category}</p>
              </div>

              <div className="border-t dark:border-gray-700 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Price per item</span>
                  <span className="dark:text-white">${product.price}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Quantity</span>
                  <span className="dark:text-white">{quantity}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                  <span className="dark:text-white">${product.price * quantity}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Shipping</span>
                  <span className="text-green-600 dark:text-green-400">FREE</span>
                </div>
              </div>

              <div className="border-t dark:border-gray-700 pt-4">
                <div className="flex justify-between font-bold text-lg">
                  <span className="dark:text-white">Total</span>
                  <span className="text-primary dark:text-blue-400">${calculateTotal()}</span>
                </div>
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={handlePayment}
                disabled={processing}
              >
                {processing ? (
                  'Processing...'
                ) : (
                  <>
                    <DollarSign className="w-4 h-4 mr-2" />
                    Place Order
                  </>
                )}
              </Button>

              <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                Your order will be confirmed after payment
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

