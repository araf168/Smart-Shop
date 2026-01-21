import { Package, Tag, Star, ShoppingCart } from 'lucide-react';
import { Card, CardContent, CardFooter } from './ui/card';
import { Button } from './ui/button';
import { useNavigate } from 'react-router-dom';

export default function ProductCard({ product }) {
  const navigate = useNavigate();

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
      <div 
        className="h-48 bg-cover bg-center"
        style={{ 
          backgroundImage: `url(${product.imageUrls?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'})` 
        }}
        onClick={() => navigate(`/products/${product.id}`)}
      />
      <CardContent className="p-4">
        <h3 className="text-xl font-bold mb-2">{product.title}</h3>
        <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4" />
            {product.category}
          </div>
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4" />
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </div>
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            {product.rating || '4.5'} / 5.0
          </div>
        </div>
        <p className="text-gray-600 dark:text-gray-400 mt-3 line-clamp-2">{product.description}</p>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between items-center">
        <div>
          <span className="text-2xl font-bold text-primary dark:text-blue-400">${product.price}</span>
        </div>
        <Button onClick={() => navigate(`/products/${product.id}`)}>
          View Details
        </Button>
      </CardFooter>
    </Card>
  );
}

