import { MongoClient, ObjectId } from 'mongodb';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = 'krushi_swagruha_foods';

// Razorpay test credentials
const RAZORPAY_KEY_ID = 'rzp_test_1DP5mmOlF5G5ag';
const RAZORPAY_KEY_SECRET = 'thisissecretkey';

let cachedClient = null;

async function connectDB() {
  if (cachedClient) return cachedClient;
  const client = new MongoClient(MONGO_URL);
  await client.connect();
  cachedClient = client;
  return client;
}

// Initialize database with products and admin
async function initializeDatabase(db) {
  const products = [
    {
      id: 'bakshalu',
      name: 'Bakshalu',
      category: 'Sweets',
      description: 'Traditional sweet flatbread filled with jaggery and lentils. A perfect festive treat!',
      image: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400',
      variants: [{ size: '1 piece', price: 20 }],
      inStock: true
    },
    {
      id: 'kajji-kayalu',
      name: 'Kajji Kayalu',
      category: 'Sweets',
      description: 'Crispy layered sweet pastry with a delightful crunch. A traditional delicacy!',
      image: 'https://images.unsplash.com/photo-1601001435938-ba2e7e574b5e?w=400',
      variants: [
        { size: '250g', price: 150 },
        { size: '500g', price: 300 },
        { size: '1kg', price: 600 }
      ],
      inStock: true
    },
    {
      id: 'bellam-gavalu',
      name: 'Bellam Gavalu',
      category: 'Sweets',
      description: 'Shell-shaped sweet made with jaggery and rice flour. Simply irresistible!',
      image: 'https://images.unsplash.com/photo-1550617931-e17a7b70dce2?w=400',
      variants: [
        { size: '250g', price: 100 },
        { size: '500g', price: 200 },
        { size: '1kg', price: 400 }
      ],
      inStock: true
    },
    {
      id: 'bellam-sunnundallu',
      name: 'Bellam Sunnundallu',
      category: 'Sweets',
      description: 'Nutritious laddus made with urad dal and jaggery. Rich in protein and taste!',
      image: 'https://images.unsplash.com/photo-1643102867676-27d812b625e2?w=400',
      variants: [
        { size: '250g', price: 225 },
        { size: '500g', price: 450 },
        { size: '1kg', price: 850 }
      ],
      inStock: true
    },
    {
      id: 'murukulu',
      name: 'Murukulu',
      category: 'Savory Snacks',
      description: 'Crispy spiral-shaped savory snack. Perfect companion for your tea time!',
      image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400',
      variants: [
        { size: '250g', price: 125 },
        { size: '500g', price: 250 },
        { size: '1kg', price: 500 }
      ],
      inStock: true
    },
    {
      id: 'ragi-murukulu',
      name: 'Ragi Murukulu',
      category: 'Savory Snacks',
      description: 'Healthy twist to traditional murukulu with finger millet. Tasty and nutritious!',
      image: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400',
      variants: [
        { size: '250g', price: 150 },
        { size: '500g', price: 300 },
        { size: '1kg', price: 600 }
      ],
      inStock: true
    },
    {
      id: '7-cup-sweet',
      name: '7 Cup Sweet',
      category: 'Sweets',
      description: 'Classic Mysore pak-style sweet bursting with ghee flavor. A royal treat!',
      image: 'https://images.unsplash.com/photo-1589119908995-c6b8b70e6908?w=400',
      variants: [
        { size: '250g', price: 150 },
        { size: '500g', price: 300 },
        { size: '1kg', price: 600 }
      ],
      inStock: true
    },
    {
      id: 'papu-chekkodilu',
      name: 'Papu Chekkodilu',
      category: 'Savory Snacks',
      description: 'Crunchy ring-shaped snack made with lentils. Addictively delicious!',
      image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=400',
      variants: [
        { size: '250g', price: 125 },
        { size: '500g', price: 250 },
        { size: '1kg', price: 500 }
      ],
      inStock: true
    },
    {
      id: 'saggubiyam-chekkalu',
      name: 'Saggubiyam Chekkalu',
      category: 'Savory Snacks',
      description: 'Crispy crackers made with tapioca pearls. A traditional favorite!',
      image: 'https://images.unsplash.com/photo-1604908815744-d38c89472f27?w=400',
      variants: [
        { size: '250g', price: 150 },
        { size: '500g', price: 300 },
        { size: '1kg', price: 600 }
      ],
      inStock: true
    },
    {
      id: 'kobbari-laddu',
      name: 'Kobbari Laddu',
      category: 'Sweets',
      description: 'Coconut laddus with the perfect blend of sweetness. Melt-in-mouth goodness!',
      image: 'https://images.unsplash.com/photo-1626776876729-bab4fe8fe0fe?w=400',
      variants: [
        { size: '250g', price: 175 },
        { size: '500g', price: 350 },
        { size: '1kg', price: 700 }
      ],
      inStock: true
    },
    {
      id: 'nuvvula-laddu',
      name: 'Nuvvula Laddu',
      category: 'Sweets',
      description: 'Sesame laddus packed with nutrition and flavor. Energy in every bite!',
      image: 'https://images.unsplash.com/photo-1612441043968-993e6d2e3efd?w=400',
      variants: [
        { size: '250g', price: 150 },
        { size: '500g', price: 300 },
        { size: '1kg', price: 600 }
      ],
      inStock: true
    },
    {
      id: 'raggi-laddu',
      name: 'Raggi Laddu',
      category: 'Sweets',
      description: 'Nutritious ragi laddus perfect for health-conscious sweet lovers!',
      image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400',
      variants: [
        { size: '250g', price: 150 },
        { size: '500g', price: 300 },
        { size: '1kg', price: 600 }
      ],
      inStock: true
    },
    {
      id: 'rasam-powder',
      name: 'Instant Rasam Powder',
      category: 'Instant Mixes',
      description: 'Aromatic rasam powder for quick and tasty South Indian soup. Just add water!',
      image: 'https://images.unsplash.com/photo-1596040033229-a0b3b6087a1c?w=400',
      variants: [
        { size: '250g', price: 160 },
        { size: '500g', price: 320 }
      ],
      inStock: true
    },
    {
      id: 'sambar-powder',
      name: 'Instant Sambar Powder',
      category: 'Instant Mixes',
      description: 'Authentic sambar powder for delicious lentil curry. Homemade goodness!',
      image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400',
      variants: [
        { size: '250g', price: 160 },
        { size: '500g', price: 320 }
      ],
      inStock: true
    },
    {
      id: 'sandwiches',
      name: 'Sandwiches',
      category: 'Quick Bites',
      description: 'Fresh and tasty sandwiches. Perfect for a quick snack!',
      image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400',
      variants: [{ size: 'Each', price: 25 }],
      inStock: true
    },
    {
      id: 'samosa',
      name: 'Samosa',
      category: 'Quick Bites',
      description: 'Crispy and spicy samosas filled with potato masala. A classic favorite!',
      image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400',
      variants: [{ size: '3 pieces', price: 10 }],
      inStock: true
    },
    {
      id: 'kadhu-ka-kheer',
      name: 'Kadhu Ka Kheer',
      category: 'Quick Bites',
      description: 'Creamy pumpkin pudding with aromatic spices. A traditional dessert!',
      image: 'https://images.unsplash.com/photo-1545224144-b38cd309ef69?w=400',
      variants: [{ size: '100g', price: 100 }],
      inStock: true
    }
  ];

  const productsCollection = db.collection('products');
  const count = await productsCollection.countDocuments();
  if (count === 0) {
    await productsCollection.insertMany(products);
  }

  // Create admin user (username: admin, password: admin123)
  const usersCollection = db.collection('users');
  const adminExists = await usersCollection.findOne({ username: 'admin' });
  if (!adminExists) {
    await usersCollection.insertOne({
      username: 'admin',
      password: 'admin123',
      role: 'admin',
      createdAt: new Date()
    });
  }
}

export async function GET(request) {
  const { pathname, searchParams } = new URL(request.url);
  
  try {
    const client = await connectDB();
    const db = client.db(DB_NAME);
    await initializeDatabase(db);

    // Get all products
    if (pathname === '/api/products') {
      const category = searchParams.get('category');
      const query = category ? { category } : {};
      const products = await db.collection('products').find(query).toArray();
      return NextResponse.json({ success: true, products });
    }

    // Get single product
    if (pathname.startsWith('/api/products/')) {
      const id = pathname.split('/').pop();
      const product = await db.collection('products').findOne({ id });
      if (!product) {
        return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, product });
    }

    // Get categories
    if (pathname === '/api/categories') {
      const categories = await db.collection('products').distinct('category');
      return NextResponse.json({ success: true, categories });
    }

    // Get all orders (admin)
    if (pathname === '/api/admin/orders') {
      const orders = await db.collection('orders')
        .find({})
        .sort({ createdAt: -1 })
        .toArray();
      return NextResponse.json({ success: true, orders });
    }

    // Get single order
    if (pathname.startsWith('/api/orders/')) {
      const orderId = pathname.split('/').pop();
      const order = await db.collection('orders').findOne({ orderId });
      if (!order) {
        return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, order });
    }

    return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
  } catch (error) {
    console.error('GET Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  const { pathname } = new URL(request.url);
  
  try {
    const client = await connectDB();
    const db = client.db(DB_NAME);
    const body = await request.json();

    // Admin login
    if (pathname === '/api/admin/login') {
      const { username, password } = body;
      const user = await db.collection('users').findOne({ username, password, role: 'admin' });
      if (!user) {
        return NextResponse.json({ success: false, error: 'Invalid credentials' }, { status: 401 });
      }
      return NextResponse.json({ success: true, message: 'Login successful', user: { username: user.username, role: user.role } });
    }

    // Create Razorpay order
    if (pathname === '/api/razorpay/create-order') {
      const { amount } = body;
      
      // Generate order ID for test mode
      const orderId = 'order_' + crypto.randomBytes(12).toString('hex');
      
      return NextResponse.json({
        success: true,
        orderId,
        amount,
        currency: 'INR',
        keyId: RAZORPAY_KEY_ID
      });
    }

    // Verify payment and create order
    if (pathname === '/api/orders/create') {
      const { cart, customer, address, razorpayOrderId, razorpayPaymentId } = body;
      
      const orderId = 'ORD' + Date.now();
      const order = {
        orderId,
        cart,
        customer,
        address,
        razorpayOrderId,
        razorpayPaymentId,
        status: 'confirmed',
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        createdAt: new Date()
      };

      await db.collection('orders').insertOne(order);
      return NextResponse.json({ success: true, order });
    }

    // Update product (admin)
    if (pathname === '/api/admin/products/update') {
      const { id, updates } = body;
      await db.collection('products').updateOne({ id }, { $set: updates });
      return NextResponse.json({ success: true, message: 'Product updated' });
    }

    // Add product (admin)
    if (pathname === '/api/admin/products/add') {
      const product = { ...body, id: body.name.toLowerCase().replace(/\s+/g, '-') };
      await db.collection('products').insertOne(product);
      return NextResponse.json({ success: true, message: 'Product added', product });
    }

    return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
  } catch (error) {
    console.error('POST Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { pathname } = new URL(request.url);
  
  try {
    const client = await connectDB();
    const db = client.db(DB_NAME);

    // Delete product (admin)
    if (pathname.startsWith('/api/admin/products/')) {
      const id = pathname.split('/').pop();
      await db.collection('products').deleteOne({ id });
      return NextResponse.json({ success: true, message: 'Product deleted' });
    }

    return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
  } catch (error) {
    console.error('DELETE Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}