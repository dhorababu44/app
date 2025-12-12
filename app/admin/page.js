'use client';

import { useState, useEffect } from 'react';
import { Package, LogOut, Trash2, Edit, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      const data = await res.json();
      if (data.success) {
        setIsAuthenticated(true);
        fetchOrders();
        fetchProducts();
      } else {
        alert('Invalid credentials');
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/admin/orders');
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.success) {
        setProducts(data.products);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCredentials({ username: '', password: '' });
    setOrders([]);
    setProducts([]);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100 px-4">
        <Card className="w-full max-w-md shadow-xl">
          <CardHeader className="text-center">
            <div className="mb-4 flex justify-center">
              <img 
                src="https://customer-assets.emergentagent.com/job_3a731040-1f1c-42e7-8075-1f10214926c6/artifacts/g8i2l6no_IMG-20251210-WA0001.jpg" 
                alt="Logo" 
                className="h-20 w-20 rounded-full object-cover"
              />
            </div>
            <CardTitle className="text-2xl md:text-3xl font-bold text-green-700">Admin Login</CardTitle>
            <p className="text-sm text-gray-600 mt-2">Krushi Swagruha Foods</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block font-semibold mb-2 text-sm">Username</label>
                <Input 
                  value={credentials.username}
                  onChange={(e) => setCredentials({...credentials, username: e.target.value})}
                  placeholder="Enter username"
                  required
                  autoComplete="username"
                  className="text-base"
                />
              </div>
              <div>
                <label className="block font-semibold mb-2 text-sm">Password</label>
                <Input 
                  type="password"
                  value={credentials.password}
                  onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                  placeholder="Enter password"
                  required
                  autoComplete="current-password"
                  className="text-base"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full bg-green-600 hover:bg-green-700"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </Button>
              <div className="mt-4 p-3 bg-gray-100 rounded text-xs text-center text-gray-600">
                <p><strong>Demo Credentials:</strong></p>
                <p>Username: <code className="bg-white px-2 py-1 rounded">admin</code></p>
                <p>Password: <code className="bg-white px-2 py-1 rounded">admin123</code></p>
              </div>
            </form>
          </CardContent>
          <CardFooter className="text-center text-sm text-gray-600">
            <a href="/" className="text-green-600 hover:underline">← Back to Store</a>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img 
              src="https://customer-assets.emergentagent.com/job_3a731040-1f1c-42e7-8075-1f10214926c6/artifacts/g8i2l6no_IMG-20251210-WA0001.jpg" 
              alt="Logo" 
              className="h-10 w-10 md:h-12 md:w-12 rounded-full object-cover"
            />
            <div>
              <h1 className="text-lg md:text-xl font-bold text-green-700">Admin Dashboard</h1>
              <p className="text-xs text-gray-600">Krushi Swagruha Foods</p>
            </div>
          </div>
          <div className="flex gap-3">
            <a href="/" target="_blank">
              <Button variant="outline" size="sm">
                View Store
              </Button>
            </a>
            <Button 
              variant="outline" 
              onClick={handleLogout}
              size="sm"
            >
              <LogOut className="mr-2 h-4 w-4" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 md:py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Total Orders</p>
                  <p className="text-3xl md:text-4xl font-bold">{orders.length}</p>
                </div>
                <Package className="h-10 w-10 md:h-12 md:w-12 opacity-80" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Total Products</p>
                  <p className="text-3xl md:text-4xl font-bold">{products.length}</p>
                </div>
                <ShoppingCart className="h-10 w-10 md:h-12 md:w-12 opacity-80" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Total Revenue</p>
                  <p className="text-3xl md:text-4xl font-bold">
                    ₹{orders.reduce((sum, order) => sum + (order.total || 0), 0).toLocaleString()}
                  </p>
                </div>
                <div className="text-2xl md:text-3xl">💰</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Orders Section */}
        <Card className="mb-6 md:mb-8">
          <CardHeader>
            <CardTitle className="text-xl md:text-2xl">Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No orders yet</p>
              </div>
            ) : (
              <div className="space-y-3 md:space-y-4">
                {orders.map((order) => (
                  <Card key={order.orderId} className="bg-gray-50">
                    <CardContent className="p-3 md:p-4">
                      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <p className="font-bold text-sm md:text-base">#{order.orderId}</p>
                            <Badge className="bg-green-600">
                              {order.status || 'confirmed'}
                            </Badge>
                          </div>
                          <div className="text-xs md:text-sm space-y-1">
                            <p><strong>Customer:</strong> {order.customer?.name || 'N/A'}</p>
                            <p><strong>Phone:</strong> {order.customer?.phone || 'N/A'}</p>
                            <p><strong>Address:</strong> {order.address || 'N/A'}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xl md:text-2xl font-bold text-green-600">
                            ₹{order.total?.toLocaleString() || 0}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(order.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                      
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-xs font-semibold mb-2">Order Items:</p>
                        <div className="space-y-1">
                          {order.cart?.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-xs md:text-sm">
                              <span>{item.name} ({item.variant}) × {item.quantity}</span>
                              <span className="font-semibold">₹{(item.price * item.quantity).toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Products Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl md:text-2xl">Product Catalog</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {products.slice(0, 12).map((product) => (
                <Card key={product.id} className="overflow-hidden">
                  <div className="relative h-32 md:h-40">
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                    <Badge className="absolute top-2 right-2 bg-green-600 text-xs">
                      {product.category}
                    </Badge>
                  </div>
                  <CardContent className="p-3">
                    <h3 className="font-semibold text-sm md:text-base mb-1">{product.name}</h3>
                    <p className="text-xs text-gray-600 mb-2">
                      {product.variants?.length || 0} variant(s)
                    </p>
                    <p className="text-sm font-bold text-green-600">
                      From ₹{Math.min(...(product.variants?.map(v => v.price) || [0]))}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
            {products.length > 12 && (
              <p className="text-center text-sm text-gray-600 mt-4">
                Showing 12 of {products.length} products
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-6 mt-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm">© 2024 Krushi Swagruha Foods - Admin Dashboard</p>
        </div>
      </footer>
    </div>
  );
}
