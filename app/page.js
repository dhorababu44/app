'use client';

import { useState, useEffect } from 'react';
import { ShoppingCart, Search, Menu, X, User, Package, LogOut, Edit, Trash2, Plus, MapPin, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [checkoutData, setCheckoutData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    pincode: ''
  });
  const [orderId, setOrderId] = useState(null);
  const [pincodeCheck, setPincodeCheck] = useState({ checked: false, available: false, estimatedDays: 0 });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    loadCartFromStorage();
  }, []);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const loadCartFromStorage = () => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  };

  const fetchProducts = async (category = null) => {
    try {
      const url = category ? `/api/products?category=${category}` : '/api/products';
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setProducts(data.products);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      if (data.success) {
        setCategories(data.categories);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const addToCart = (product, variant, quantity = 1) => {
    const cartItem = {
      productId: product.id,
      name: product.name,
      image: product.image,
      variant: variant.size,
      price: variant.price,
      quantity
    };

    const existingIndex = cart.findIndex(
      item => item.productId === cartItem.productId && item.variant === cartItem.variant
    );

    if (existingIndex >= 0) {
      const newCart = [...cart];
      newCart[existingIndex].quantity += quantity;
      setCart(newCart);
    } else {
      setCart([...cart, cartItem]);
    }
  };

  const updateCartQuantity = (index, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(index);
      return;
    }
    const newCart = [...cart];
    newCart[index].quantity = newQuantity;
    setCart(newCart);
  };

  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const checkPincodeDelivery = () => {
    const pincode = checkoutData.pincode;
    if (!pincode || pincode.length !== 6) {
      alert('Please enter a valid 6-digit pincode');
      return;
    }

    // List of serviceable pincodes (example - you can expand this)
    const serviceablePincodes = [
      '500001', '500002', '500003', '500004', '500005', '500006', '500007', '500008', '500009', '500010',
      '500011', '500012', '500013', '500014', '500015', '500016', '500017', '500018', '500019', '500020',
      '500025', '500026', '500027', '500028', '500029', '500030', '500032', '500033', '500034', '500035',
      '500036', '500038', '500039', '500040', '500044', '500045', '500046', '500047', '500048', '500049',
      '500050', '500051', '500052', '500053', '500054', '500055', '500056', '500057', '500058', '500059',
      '500060', '500061', '500062', '500063', '500064', '500065', '500066', '500067', '500068', '500069',
      '500070', '500071', '500072', '500073', '500074', '500075', '500076', '500077', '500078', '500079',
      '500080', '500081', '500082', '500083', '500084', '500085', '500086', '500087', '500088', '500089',
      '500090', '500091', '500092', '500093', '500094', '500095', '500096', '500097', '500098', '500099',
      '560001', '560002', '560003', '560004', '560005', // Bangalore
      '400001', '400002', '400003', '400004', '400005', // Mumbai
      '110001', '110002', '110003', '110004', '110005', // Delhi
      '600001', '600002', '600003', '600004', '600005', // Chennai
    ];

    const isAvailable = serviceablePincodes.includes(pincode);
    const estimatedDays = isAvailable ? Math.floor(Math.random() * 3) + 2 : 0; // 2-4 days

    setPincodeCheck({
      checked: true,
      available: isAvailable,
      estimatedDays: estimatedDays
    });
  };

  const handleCheckout = async () => {
    if (!checkoutData.name || !checkoutData.phone || !checkoutData.address) {
      alert('Please fill all required fields');
      return;
    }

    try {
      // Create Razorpay order
      const amount = getCartTotal();
      const orderRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: amount * 100 }) // Convert to paise
      });
      const orderData = await orderRes.json();

      if (!orderData.success) {
        alert('Failed to create order');
        return;
      }

      // Open Razorpay payment dialog
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: 'INR',
        name: 'Krushi Swagruha Foods',
        description: 'Order Payment',
        order_id: orderData.orderId,
        handler: async function(response) {
          // Payment successful, create order
          const createOrderRes = await fetch('/api/orders/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              cart,
              customer: checkoutData,
              address: `${checkoutData.address}, ${checkoutData.city}, ${checkoutData.pincode}`,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id
            })
          });
          const createOrderData = await createOrderRes.json();
          
          if (createOrderData.success) {
            setOrderId(createOrderData.order.orderId);
            setCart([]);
            setCurrentPage('order-confirmation');
          }
        },
        prefill: {
          name: checkoutData.name,
          email: checkoutData.email,
          contact: checkoutData.phone
        },
        theme: {
          color: '#16a34a'
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Checkout failed');
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Home Page
  const HomePage = () => (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-green-600 to-green-700 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="mb-6 flex justify-center">
            <img 
              src="https://customer-assets.emergentagent.com/job_3a731040-1f1c-42e7-8075-1f10214926c6/artifacts/g8i2l6no_IMG-20251210-WA0001.jpg" 
              alt="Krushi Swagruha Foods" 
              className="h-32 w-32 rounded-full border-4 border-white shadow-xl object-cover"
            />
          </div>
          <h1 className="text-5xl font-bold mb-4">Krushi Swagruha Foods</h1>
          <p className="text-xl mb-2">Traditional Taste, Homemade Goodness</p>
          <p className="text-lg opacity-90">Authentic Indian sweets and snacks delivered to your door</p>
          <Button 
            onClick={() => setCurrentPage('products')} 
            size="lg" 
            className="mt-8 bg-white text-green-700 hover:bg-green-50 text-lg px-8 py-6"
          >
            Shop Now
          </Button>
        </div>
      </div>

      {/* Categories Section */}
      <div className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">Shop by Category</h2>
        <div className="flex justify-center">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-5xl w-full">
            {categories.map((category) => (
              <Card 
                key={category} 
                className="cursor-pointer hover:shadow-xl transition-all transform hover:-translate-y-1"
                onClick={() => {
                  setSelectedCategory(category);
                  setCurrentPage('products');
                }}
              >
                <CardContent className="p-4 md:p-6 text-center">
                  <div className="text-3xl md:text-4xl mb-2 md:mb-3">
                    {category === 'Sweets' && '🍬'}
                    {category === 'Savory Snacks' && '🥨'}
                    {category === 'Instant Mixes' && '🌶️'}
                    {category === 'Quick Bites' && '🍽️'}
                  </div>
                  <h3 className="font-semibold text-sm md:text-lg">{category}</h3>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <div className="container mx-auto px-4 py-16 bg-green-50 rounded-lg">
        <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">Featured Products</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.slice(0, 4).map((product) => (
            <Card key={product.id} className="hover:shadow-xl transition-all">
              <CardHeader className="p-0">
                <div className="relative h-48 w-full">
                  <img 
                    src={product.image} 
                    alt={product.name}
                    className="w-full h-full object-cover rounded-t-lg"
                  />
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <CardTitle className="text-lg mb-2">{product.name}</CardTitle>
                <p className="text-sm text-gray-600 mb-3">{product.description}</p>
                <p className="text-lg font-bold text-green-600">₹{product.variants[0].price}</p>
              </CardContent>
              <CardFooter>
                <Button 
                  onClick={() => {
                    setSelectedProduct(product);
                    setCurrentPage('product-detail');
                  }}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  View Details
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>

      {/* Contact Section */}
      <div className="container mx-auto px-4 py-16">
        <Card className="bg-gradient-to-r from-green-600 to-green-700 text-white">
          <CardContent className="p-8 text-center">
            <h2 className="text-3xl font-bold mb-4">Contact Us</h2>
            <div className="grid md:grid-cols-3 gap-6 mt-8">
              <div>
                <h3 className="font-semibold mb-2">📞 Phone</h3>
                <p>+91 9876543210</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">📧 Email</h3>
                <p>info@krushiswagruha.com</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">📍 Address</h3>
                <p>Hyderabad, Telangana, India</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // Products Page
  const ProductsPage = () => (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Our Products</h1>
      
      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-8">
        <Input 
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-xs"
        />
        <div className="flex gap-2 flex-wrap">
          <Button 
            variant={!selectedCategory ? 'default' : 'outline'}
            onClick={() => {
              setSelectedCategory(null);
              fetchProducts();
            }}
          >
            All
          </Button>
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? 'default' : 'outline'}
              onClick={() => {
                setSelectedCategory(category);
                fetchProducts(category);
              }}
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredProducts.map((product) => (
          <Card key={product.id} className="hover:shadow-xl transition-all">
            <CardHeader className="p-0">
              <div className="relative h-48 w-full">
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="w-full h-full object-cover rounded-t-lg"
                />
              </div>
              <Badge className="absolute top-2 right-2 bg-green-600">
                {product.category}
              </Badge>
            </CardHeader>
            <CardContent className="p-4">
              <CardTitle className="text-lg mb-2">{product.name}</CardTitle>
              <p className="text-sm text-gray-600 line-clamp-2 mb-3">{product.description}</p>
              <p className="text-lg font-bold text-green-600">
                From ₹{Math.min(...product.variants.map(v => v.price))}
              </p>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={() => {
                  setSelectedProduct(product);
                  setCurrentPage('product-detail');
                }}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                View Details
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );

  // Product Detail Page
  const ProductDetailPage = () => {
    const [selectedVariant, setSelectedVariant] = useState(selectedProduct?.variants[0]);
    const [quantity, setQuantity] = useState(1);

    return (
      <div className="container mx-auto px-4 py-8">
        <Button 
          variant="outline" 
          onClick={() => setCurrentPage('products')}
          className="mb-6"
        >
          ← Back to Products
        </Button>
        
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <img 
              src={selectedProduct?.image} 
              alt={selectedProduct?.name}
              className="w-full rounded-lg shadow-lg"
            />
          </div>
          
          <div>
            <Badge className="mb-4 bg-green-600">{selectedProduct?.category}</Badge>
            <h1 className="text-4xl font-bold mb-4">{selectedProduct?.name}</h1>
            <p className="text-gray-600 text-lg mb-6">{selectedProduct?.description}</p>
            
            <div className="mb-6">
              <h3 className="font-semibold mb-3 text-lg">Select Size:</h3>
              <div className="flex flex-wrap gap-3">
                {selectedProduct?.variants.map((variant, index) => (
                  <Button
                    key={index}
                    variant={selectedVariant === variant ? 'default' : 'outline'}
                    onClick={() => setSelectedVariant(variant)}
                    className={selectedVariant === variant ? 'bg-green-600' : ''}
                  >
                    {variant.size} - ₹{variant.price}
                  </Button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold mb-3 text-lg">Quantity:</h3>
              <div className="flex items-center gap-4">
                <Button 
                  variant="outline" 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  -
                </Button>
                <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                <Button 
                  variant="outline" 
                  onClick={() => setQuantity(quantity + 1)}
                >
                  +
                </Button>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-3xl font-bold text-green-600">
                Total: ₹{(selectedVariant?.price || 0) * quantity}
              </p>
            </div>

            <Button 
              size="lg"
              className="w-full bg-green-600 hover:bg-green-700 text-lg py-6"
              onClick={() => {
                addToCart(selectedProduct, selectedVariant, quantity);
                alert('Added to cart!');
              }}
            >
              Add to Cart
            </Button>
          </div>
        </div>
      </div>
    );
  };

  // Cart Page
  const CartPage = () => (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Shopping Cart</h1>
      
      {cart.length === 0 ? (
        <div className="text-center py-16">
          <ShoppingCart className="mx-auto h-24 w-24 text-gray-400 mb-4" />
          <p className="text-xl text-gray-600 mb-6">Your cart is empty</p>
          <Button onClick={() => setCurrentPage('products')} className="bg-green-600">
            Continue Shopping
          </Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            {cart.map((item, index) => (
              <Card key={index} className="mb-4">
                <CardContent className="p-4 flex gap-4">
                  <img 
                    src={item.image} 
                    alt={item.name}
                    className="w-24 h-24 object-cover rounded"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{item.name}</h3>
                    <p className="text-gray-600">{item.variant}</p>
                    <p className="text-green-600 font-semibold">₹{item.price}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => updateCartQuantity(index, item.quantity - 1)}
                    >
                      -
                    </Button>
                    <span className="font-semibold">{item.quantity}</span>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => updateCartQuantity(index, item.quantity + 1)}
                    >
                      +
                    </Button>
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => removeFromCart(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-semibold">₹{getCartTotal()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery:</span>
                    <span className="font-semibold">Free</span>
                  </div>
                  <div className="border-t pt-3 flex justify-between text-lg">
                    <span className="font-bold">Total:</span>
                    <span className="font-bold text-green-600">₹{getCartTotal()}</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={() => setCurrentPage('checkout')}
                >
                  Proceed to Checkout
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      )}
    </div>
  );

  // Checkout Page
  const CheckoutPage = () => (
    <div className="container mx-auto px-4 py-4 md:py-8">
      <h1 className="text-2xl md:text-4xl font-bold mb-4 md:mb-8">Checkout</h1>
      
      <div className="grid md:grid-cols-3 gap-6 md:gap-8">
        <div className="md:col-span-2 space-y-4 md:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Delivery Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block font-semibold mb-2 text-sm md:text-base">Full Name *</label>
                <Input 
                  value={checkoutData.name}
                  onChange={(e) => setCheckoutData({...checkoutData, name: e.target.value})}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  className="text-base"
                />
              </div>
              <div>
                <label className="block font-semibold mb-2 text-sm md:text-base">Email</label>
                <Input 
                  type="email"
                  value={checkoutData.email}
                  onChange={(e) => setCheckoutData({...checkoutData, email: e.target.value})}
                  placeholder="Enter your email"
                  autoComplete="email"
                  className="text-base"
                />
              </div>
              <div>
                <label className="block font-semibold mb-2 text-sm md:text-base">Phone *</label>
                <Input 
                  type="tel"
                  value={checkoutData.phone}
                  onChange={(e) => setCheckoutData({...checkoutData, phone: e.target.value})}
                  placeholder="Enter your phone number"
                  autoComplete="tel"
                  className="text-base"
                />
              </div>
              <div>
                <label className="block font-semibold mb-2 text-sm md:text-base">Address *</label>
                <Input 
                  value={checkoutData.address}
                  onChange={(e) => setCheckoutData({...checkoutData, address: e.target.value})}
                  placeholder="House no, Street, Area"
                  autoComplete="street-address"
                  className="text-base"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-2 text-sm md:text-base">City *</label>
                  <Input 
                    value={checkoutData.city}
                    onChange={(e) => setCheckoutData({...checkoutData, city: e.target.value})}
                    placeholder="City"
                    autoComplete="address-level2"
                    className="text-base"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-2 text-sm md:text-base">Pincode *</label>
                  <div className="flex gap-2">
                    <Input 
                      value={checkoutData.pincode}
                      onChange={(e) => {
                        setCheckoutData({...checkoutData, pincode: e.target.value});
                        setPincodeCheck({ checked: false, available: false, estimatedDays: 0 });
                      }}
                      placeholder="Pincode"
                      autoComplete="postal-code"
                      maxLength={6}
                      className="text-base"
                    />
                    <Button 
                      variant="outline" 
                      onClick={checkPincodeDelivery}
                      className="whitespace-nowrap"
                    >
                      <MapPin className="h-4 w-4 mr-1" /> Check
                    </Button>
                  </div>
                  {pincodeCheck.checked && (
                    <div className={`mt-2 p-3 rounded-lg flex items-center gap-2 text-sm ${
                      pincodeCheck.available ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                    }`}>
                      {pincodeCheck.available ? (
                        <>
                          <CheckCircle className="h-5 w-5" />
                          <span>Available! Delivery in {pincodeCheck.estimatedDays} days</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-5 w-5" />
                          <span>Sorry, we don't deliver to this pincode yet</span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cart Items in Checkout */}
          <Card>
            <CardHeader>
              <CardTitle>Items in Cart</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {cart.map((item, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <img 
                      src={item.image} 
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm md:text-base truncate">{item.name}</h4>
                      <p className="text-xs md:text-sm text-gray-600">{item.variant}</p>
                      <p className="text-sm font-semibold text-green-600">₹{item.price} x {item.quantity}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm md:text-base">₹{item.price * item.quantity}</span>
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => removeFromCart(index)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div>
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 mb-4">
                {cart.map((item, index) => (
                  <div key={index} className="flex justify-between text-xs md:text-sm">
                    <span className="truncate mr-2">{item.name} ({item.variant}) x{item.quantity}</span>
                    <span className="whitespace-nowrap">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-3 space-y-2">
                <div className="flex justify-between text-sm md:text-base">
                  <span>Subtotal:</span>
                  <span className="font-semibold">₹{getCartTotal()}</span>
                </div>
                <div className="flex justify-between text-base md:text-lg font-bold">
                  <span>Total:</span>
                  <span className="text-green-600">₹{getCartTotal()}</span>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full bg-green-600 hover:bg-green-700"
                onClick={handleCheckout}
                disabled={!pincodeCheck.checked || !pincodeCheck.available}
              >
                {!pincodeCheck.checked ? 'Check Pincode First' : !pincodeCheck.available ? 'Pincode Not Serviceable' : 'Pay with Razorpay'}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );

  // Order Confirmation Page
  const OrderConfirmationPage = () => (
    <div className="container mx-auto px-4 py-16 text-center">
      <div className="max-w-2xl mx-auto">
        <div className="bg-green-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
          <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-4xl font-bold mb-4">Order Confirmed!</h1>
        <p className="text-xl text-gray-600 mb-6">Thank you for your order</p>
        <Card>
          <CardContent className="p-6">
            <p className="text-lg mb-4">Your order ID is:</p>
            <p className="text-2xl font-bold text-green-600 mb-6">{orderId}</p>
            <p className="text-gray-600">We'll deliver your order soon. You'll receive updates via phone.</p>
          </CardContent>
        </Card>
        <Button 
          className="mt-6 bg-green-600 hover:bg-green-700"
          onClick={() => setCurrentPage('home')}
        >
          Continue Shopping
        </Button>
      </div>
    </div>
  );

  // Admin Login Page
  const AdminLoginPage = () => (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center">Admin Login</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block font-semibold mb-2">Username</label>
              <Input 
                value={adminCredentials.username}
                onChange={(e) => setAdminCredentials({...adminCredentials, username: e.target.value})}
                placeholder="Enter username"
              />
            </div>
            <div>
              <label className="block font-semibold mb-2">Password</label>
              <Input 
                type="password"
                value={adminCredentials.password}
                onChange={(e) => setAdminCredentials({...adminCredentials, password: e.target.value})}
                placeholder="Enter password"
              />
            </div>
            <Button type="submit" className="w-full bg-green-600 hover:bg-green-700">
              Login
            </Button>
            <p className="text-sm text-center text-gray-600 mt-4">
              Demo: username: <code>admin</code>, password: <code>admin123</code>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );

  // Admin Dashboard
  const AdminDashboard = () => (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">Admin Dashboard</h1>
        <Button 
          variant="outline" 
          onClick={() => {
            setIsAdmin(false);
            setCurrentPage('home');
          }}
        >
          <LogOut className="mr-2 h-4 w-4" /> Logout
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6 text-center">
            <Package className="mx-auto h-12 w-12 text-green-600 mb-3" />
            <p className="text-3xl font-bold">{orders.length}</p>
            <p className="text-gray-600">Total Orders</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <ShoppingCart className="mx-auto h-12 w-12 text-blue-600 mb-3" />
            <p className="text-3xl font-bold">{products.length}</p>
            <p className="text-gray-600">Total Products</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
            <p className="text-3xl font-bold text-green-600">
              ₹{orders.reduce((sum, order) => sum + order.total, 0)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.orderId} className="bg-gray-50">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold text-lg">Order #{order.orderId}</p>
                      <p className="text-sm text-gray-600">
                        {order.customer.name} - {order.customer.phone}
                      </p>
                      <p className="text-sm text-gray-600">{order.address}</p>
                    </div>
                    <Badge className="bg-green-600">₹{order.total}</Badge>
                  </div>
                  <div className="mt-3">
                    <p className="text-sm font-semibold mb-1">Items:</p>
                    {order.cart.map((item, idx) => (
                      <p key={idx} className="text-sm text-gray-600">
                        {item.name} ({item.variant}) x{item.quantity}
                      </p>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      {currentPage !== 'admin-login' && currentPage !== 'admin-dashboard' && (
        <header className="bg-white shadow-md sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentPage('home')}>
              <img 
                src="https://customer-assets.emergentagent.com/job_3a731040-1f1c-42e7-8075-1f10214926c6/artifacts/g8i2l6no_IMG-20251210-WA0001.jpg" 
                alt="Logo" 
                className="h-12 w-12 rounded-full object-cover"
              />
              <div>
                <h1 className="text-xl font-bold text-green-700">Krushi Swagruha</h1>
                <p className="text-xs text-gray-600">Traditional Foods</p>
              </div>
            </div>
            
            <nav className="hidden md:flex gap-6">
              <Button variant="ghost" onClick={() => setCurrentPage('home')}>Home</Button>
              <Button variant="ghost" onClick={() => setCurrentPage('products')}>Products</Button>
              <Button variant="ghost" onClick={() => setCurrentPage('admin-login')}>Admin</Button>
            </nav>
            
            <Button 
              onClick={() => setCurrentPage('cart')}
              className="relative bg-green-600 hover:bg-green-700"
            >
              <ShoppingCart className="h-5 w-5" />
              {cart.length > 0 && (
                <Badge className="absolute -top-2 -right-2 bg-red-500">{cart.length}</Badge>
              )}
            </Button>
          </div>
        </header>
      )}

      {/* Main Content */}
      {currentPage === 'home' && <HomePage />}
      {currentPage === 'products' && <ProductsPage />}
      {currentPage === 'product-detail' && selectedProduct && <ProductDetailPage />}
      {currentPage === 'cart' && <CartPage />}
      {currentPage === 'checkout' && <CheckoutPage />}
      {currentPage === 'order-confirmation' && <OrderConfirmationPage />}
      {currentPage === 'admin-login' && <AdminLoginPage />}
      {currentPage === 'admin-dashboard' && isAdmin && <AdminDashboard />}

      {/* Footer */}
      {currentPage !== 'admin-login' && currentPage !== 'admin-dashboard' && (
        <footer className="bg-gray-900 text-white py-8 mt-16">
          <div className="container mx-auto px-4 text-center">
            <p className="mb-2">© 2024 Krushi Swagruha Foods. All rights reserved.</p>
            <p className="text-sm text-gray-400">Traditional Taste, Homemade Goodness</p>
          </div>
        </footer>
      )}

      {/* Razorpay Script */}
      <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
    </div>
  );
}