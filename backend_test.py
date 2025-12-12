#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Krushi Swagruha Foods E-commerce Website
Tests all API endpoints including Products, Razorpay, Orders, and Admin APIs
"""

import requests
import json
import time
import os
from datetime import datetime

# Get base URL from environment
BASE_URL = "https://foodify-web.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/api"

class BackendTester:
    def __init__(self):
        self.session = requests.Session()
        self.test_results = []
        self.created_order_id = None
        
    def log_test(self, test_name, success, details, response_data=None):
        """Log test results"""
        result = {
            'test': test_name,
            'success': success,
            'details': details,
            'timestamp': datetime.now().isoformat(),
            'response_data': response_data
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {test_name}: {details}")
        if response_data and not success:
            print(f"   Response: {json.dumps(response_data, indent=2)}")
        print()

    def test_products_api(self):
        """Test Products API endpoints"""
        print("=== TESTING PRODUCTS API ===")
        
        # Test 1: Get all products
        try:
            response = self.session.get(f"{API_BASE}/products")
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'products' in data:
                    product_count = len(data['products'])
                    self.log_test(
                        "GET /api/products", 
                        True, 
                        f"Successfully fetched {product_count} products",
                        {'product_count': product_count, 'sample_product': data['products'][0] if data['products'] else None}
                    )
                else:
                    self.log_test("GET /api/products", False, "Invalid response format", data)
            else:
                self.log_test("GET /api/products", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("GET /api/products", False, f"Exception: {str(e)}")

        # Test 2: Get products by category (Sweets)
        try:
            response = self.session.get(f"{API_BASE}/products?category=Sweets")
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'products' in data:
                    sweet_count = len(data['products'])
                    all_sweets = all(p.get('category') == 'Sweets' for p in data['products'])
                    self.log_test(
                        "GET /api/products?category=Sweets", 
                        all_sweets, 
                        f"Fetched {sweet_count} sweet products, all correctly categorized: {all_sweets}",
                        {'sweet_count': sweet_count}
                    )
                else:
                    self.log_test("GET /api/products?category=Sweets", False, "Invalid response format", data)
            else:
                self.log_test("GET /api/products?category=Sweets", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("GET /api/products?category=Sweets", False, f"Exception: {str(e)}")

        # Test 3: Get single product by ID (bakshalu)
        try:
            response = self.session.get(f"{API_BASE}/products/bakshalu")
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'product' in data:
                    product = data['product']
                    is_bakshalu = product.get('id') == 'bakshalu' and product.get('name') == 'Bakshalu'
                    self.log_test(
                        "GET /api/products/bakshalu", 
                        is_bakshalu, 
                        f"Successfully fetched Bakshalu product: {is_bakshalu}",
                        {'product_id': product.get('id'), 'product_name': product.get('name')}
                    )
                else:
                    self.log_test("GET /api/products/bakshalu", False, "Invalid response format", data)
            else:
                self.log_test("GET /api/products/bakshalu", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("GET /api/products/bakshalu", False, f"Exception: {str(e)}")

        # Test 4: Get categories
        try:
            response = self.session.get(f"{API_BASE}/categories")
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'categories' in data:
                    categories = data['categories']
                    expected_categories = ['Sweets', 'Savory Snacks', 'Instant Mixes', 'Quick Bites']
                    has_expected = all(cat in categories for cat in expected_categories)
                    self.log_test(
                        "GET /api/categories", 
                        has_expected, 
                        f"Fetched {len(categories)} categories, has expected categories: {has_expected}",
                        {'categories': categories}
                    )
                else:
                    self.log_test("GET /api/categories", False, "Invalid response format", data)
            else:
                self.log_test("GET /api/categories", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("GET /api/categories", False, f"Exception: {str(e)}")

    def test_razorpay_api(self):
        """Test Razorpay API endpoints"""
        print("=== TESTING RAZORPAY API ===")
        
        # Test: Create Razorpay order
        try:
            payload = {"amount": 50000}
            response = self.session.post(f"{API_BASE}/razorpay/create-order", json=payload)
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'orderId' in data and 'keyId' in data:
                    order_id = data['orderId']
                    key_id = data['keyId']
                    amount = data.get('amount')
                    currency = data.get('currency')
                    
                    success = (order_id.startswith('order_') and 
                             key_id == 'rzp_test_1DP5mmOlF5G5ag' and 
                             amount == 50000 and 
                             currency == 'INR')
                    
                    self.log_test(
                        "POST /api/razorpay/create-order", 
                        success, 
                        f"Created Razorpay order successfully: {success}",
                        {'orderId': order_id, 'keyId': key_id, 'amount': amount, 'currency': currency}
                    )
                else:
                    self.log_test("POST /api/razorpay/create-order", False, "Invalid response format", data)
            else:
                self.log_test("POST /api/razorpay/create-order", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("POST /api/razorpay/create-order", False, f"Exception: {str(e)}")

    def test_orders_api(self):
        """Test Orders API endpoints"""
        print("=== TESTING ORDERS API ===")
        
        # Test: Create order
        try:
            payload = {
                "cart": [
                    {
                        "productId": "bakshalu",
                        "name": "Bakshalu",
                        "image": "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400",
                        "variant": "1 piece",
                        "price": 20,
                        "quantity": 2
                    }
                ],
                "customer": {
                    "name": "Rajesh Kumar",
                    "email": "rajesh.kumar@example.com",
                    "phone": "9876543210"
                },
                "address": "123 MG Road, Bangalore, Karnataka, 560001",
                "razorpayOrderId": "order_test123",
                "razorpayPaymentId": "pay_test123"
            }
            
            response = self.session.post(f"{API_BASE}/orders/create", json=payload)
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'order' in data:
                    order = data['order']
                    order_id = order.get('orderId')
                    total = order.get('total')
                    status = order.get('status')
                    
                    success = (order_id and order_id.startswith('ORD') and 
                             total == 40 and status == 'confirmed')
                    
                    if success:
                        self.created_order_id = order_id  # Store for later test
                    
                    self.log_test(
                        "POST /api/orders/create", 
                        success, 
                        f"Created order successfully: {success}",
                        {'orderId': order_id, 'total': total, 'status': status}
                    )
                else:
                    self.log_test("POST /api/orders/create", False, "Invalid response format", data)
            else:
                self.log_test("POST /api/orders/create", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("POST /api/orders/create", False, f"Exception: {str(e)}")

        # Test: Get single order (if we created one)
        if self.created_order_id:
            try:
                response = self.session.get(f"{API_BASE}/orders/{self.created_order_id}")
                if response.status_code == 200:
                    data = response.json()
                    if data.get('success') and 'order' in data:
                        order = data['order']
                        fetched_order_id = order.get('orderId')
                        success = fetched_order_id == self.created_order_id
                        
                        self.log_test(
                            f"GET /api/orders/{self.created_order_id}", 
                            success, 
                            f"Fetched order successfully: {success}",
                            {'orderId': fetched_order_id}
                        )
                    else:
                        self.log_test(f"GET /api/orders/{self.created_order_id}", False, "Invalid response format", data)
                else:
                    self.log_test(f"GET /api/orders/{self.created_order_id}", False, f"HTTP {response.status_code}", response.text)
            except Exception as e:
                self.log_test(f"GET /api/orders/{self.created_order_id}", False, f"Exception: {str(e)}")

    def test_admin_api(self):
        """Test Admin API endpoints"""
        print("=== TESTING ADMIN API ===")
        
        # Test: Admin login
        try:
            payload = {"username": "admin", "password": "admin123"}
            response = self.session.post(f"{API_BASE}/admin/login", json=payload)
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'user' in data:
                    user = data['user']
                    username = user.get('username')
                    role = user.get('role')
                    success = username == 'admin' and role == 'admin'
                    
                    self.log_test(
                        "POST /api/admin/login", 
                        success, 
                        f"Admin login successful: {success}",
                        {'username': username, 'role': role}
                    )
                else:
                    self.log_test("POST /api/admin/login", False, "Invalid response format", data)
            else:
                self.log_test("POST /api/admin/login", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("POST /api/admin/login", False, f"Exception: {str(e)}")

        # Test: Get all orders (admin)
        try:
            response = self.session.get(f"{API_BASE}/admin/orders")
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'orders' in data:
                    orders = data['orders']
                    order_count = len(orders)
                    self.log_test(
                        "GET /api/admin/orders", 
                        True, 
                        f"Fetched {order_count} orders successfully",
                        {'order_count': order_count}
                    )
                else:
                    self.log_test("GET /api/admin/orders", False, "Invalid response format", data)
            else:
                self.log_test("GET /api/admin/orders", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("GET /api/admin/orders", False, f"Exception: {str(e)}")

        # Test: Update product (admin)
        try:
            payload = {"id": "bakshalu", "updates": {"inStock": False}}
            response = self.session.post(f"{API_BASE}/admin/products/update", json=payload)
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    self.log_test(
                        "POST /api/admin/products/update", 
                        True, 
                        "Product updated successfully",
                        data
                    )
                    
                    # Verify the update by fetching the product
                    time.sleep(0.5)  # Small delay
                    verify_response = self.session.get(f"{API_BASE}/products/bakshalu")
                    if verify_response.status_code == 200:
                        verify_data = verify_response.json()
                        if verify_data.get('success') and 'product' in verify_data:
                            product = verify_data['product']
                            in_stock = product.get('inStock')
                            self.log_test(
                                "Verify product update", 
                                in_stock == False, 
                                f"Product inStock status updated correctly: {in_stock == False}",
                                {'inStock': in_stock}
                            )
                        else:
                            self.log_test("Verify product update", False, "Could not verify update", verify_data)
                    
                else:
                    self.log_test("POST /api/admin/products/update", False, "Invalid response format", data)
            else:
                self.log_test("POST /api/admin/products/update", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("POST /api/admin/products/update", False, f"Exception: {str(e)}")

    def test_database_initialization(self):
        """Test database initialization and data integrity"""
        print("=== TESTING DATABASE INITIALIZATION ===")
        
        # Test: Verify all 17 products are initialized
        try:
            response = self.session.get(f"{API_BASE}/products")
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'products' in data:
                    products = data['products']
                    product_count = len(products)
                    expected_count = 17
                    
                    # Check if we have all expected products
                    expected_products = [
                        'bakshalu', 'kajji-kayalu', 'bellam-gavalu', 'bellam-sunnundallu',
                        'murukulu', 'ragi-murukulu', '7-cup-sweet', 'papu-chekkodilu',
                        'saggubiyam-chekkalu', 'kobbari-laddu', 'nuvvula-laddu', 'raggi-laddu',
                        'rasam-powder', 'sambar-powder', 'sandwiches', 'samosa', 'kadhu-ka-kheer'
                    ]
                    
                    product_ids = [p.get('id') for p in products]
                    all_products_present = all(pid in product_ids for pid in expected_products)
                    
                    success = product_count == expected_count and all_products_present
                    
                    self.log_test(
                        "Database products initialization", 
                        success, 
                        f"Expected {expected_count} products, found {product_count}, all present: {all_products_present}",
                        {'expected': expected_count, 'actual': product_count, 'all_present': all_products_present}
                    )
                else:
                    self.log_test("Database products initialization", False, "Could not fetch products", data)
            else:
                self.log_test("Database products initialization", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Database products initialization", False, f"Exception: {str(e)}")

        # Test: Verify admin user exists
        try:
            payload = {"username": "admin", "password": "admin123"}
            response = self.session.post(f"{API_BASE}/admin/login", json=payload)
            success = response.status_code == 200 and response.json().get('success', False)
            
            self.log_test(
                "Database admin user initialization", 
                success, 
                f"Admin user exists and can login: {success}"
            )
        except Exception as e:
            self.log_test("Database admin user initialization", False, f"Exception: {str(e)}")

    def run_all_tests(self):
        """Run all backend tests"""
        print(f"🚀 Starting Backend API Tests for Krushi Swagruha Foods")
        print(f"📍 Base URL: {BASE_URL}")
        print(f"🔗 API Base: {API_BASE}")
        print("=" * 80)
        
        # Run all test suites
        self.test_database_initialization()
        self.test_products_api()
        self.test_razorpay_api()
        self.test_orders_api()
        self.test_admin_api()
        
        # Summary
        print("=" * 80)
        print("📊 TEST SUMMARY")
        print("=" * 80)
        
        total_tests = len(self.test_results)
        passed_tests = sum(1 for result in self.test_results if result['success'])
        failed_tests = total_tests - passed_tests
        
        print(f"Total Tests: {total_tests}")
        print(f"✅ Passed: {passed_tests}")
        print(f"❌ Failed: {failed_tests}")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if failed_tests > 0:
            print("\n🔍 FAILED TESTS:")
            for result in self.test_results:
                if not result['success']:
                    print(f"  ❌ {result['test']}: {result['details']}")
        
        print("\n" + "=" * 80)
        return passed_tests, failed_tests, self.test_results

if __name__ == "__main__":
    tester = BackendTester()
    passed, failed, results = tester.run_all_tests()
    
    # Exit with appropriate code
    exit(0 if failed == 0 else 1)