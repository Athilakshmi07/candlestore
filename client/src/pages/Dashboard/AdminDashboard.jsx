import { useState, useEffect, useRef } from 'react';
import { Fade, Slide } from 'react-awesome-reveal';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { useAuth } from '../../contexts/AuthProvider';
import {
  getProducts, createProduct, updateProduct, deleteProduct, adjustStock,
  bulkUploadProducts, exportProductsUrl,
  getAllOrders, updateOrderStatus,
  getAllUsers, createUser, updateUser, deleteUser,
  getAnalyticsSummary, getOrdersTrend, getTopProducts, getRevenueByCategory,
  getCoupons, createCoupon, toggleCoupon, deleteCoupon,
  getActivityLogs, uploadImage
} from '../../services/api';
import './Dashboard.css';

const CHART_COLORS = ['#D4A373', '#E07A5F', '#7C3AED', '#4CAF50', '#42A5F5', '#FF9800', '#EF5350'];

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('analytics');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);

  // Analytics
  const [summary, setSummary] = useState(null);
  const [ordersTrend, setOrdersTrend] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [categoryRevenue, setCategoryRevenue] = useState([]);

  // Coupons
  const [coupons, setCoupons] = useState([]);

  // Activity
  const [activityLogs, setActivityLogs] = useState([]);

  // Bulk Upload
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Product Image Upload
  const [imageFile, setImageFile] = useState(null);
  const [imageUploading, setImageUploading] = useState(false);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();
  const { register: registerCoupon, handleSubmit: handleCouponSubmit, reset: resetCoupon, formState: { errors: couponErrors } } = useForm();
  const { register: registerUser, handleSubmit: handleUserSubmit, reset: resetUser, setValue: setUserValue, formState: { errors: userErrors } } = useForm();

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = () => {
    fetchProducts();
    fetchOrders();
    fetchUsers();
    fetchAnalytics();
    fetchCoupons();
    fetchActivity();
  };

  const fetchProducts = async () => { try { const r = await getProducts(); setProducts(r.data); } catch (e) { console.error(e); } };
  const fetchOrders = async () => { try { const r = await getAllOrders(); setOrders(r.data); } catch (e) { console.error(e); } };
  const fetchUsers = async () => { try { const r = await getAllUsers(); setUsers(r.data); } catch (e) { console.error(e); } };
  const fetchCoupons = async () => { try { const r = await getCoupons(); setCoupons(r.data); } catch (e) { console.error(e); } };
  const fetchActivity = async () => { try { const r = await getActivityLogs(100); setActivityLogs(r.data); } catch (e) { console.error(e); } };

  const fetchAnalytics = async () => {
    try {
      const [sumRes, trendRes, topRes, catRes] = await Promise.all([
        getAnalyticsSummary(), getOrdersTrend(), getTopProducts(), getRevenueByCategory(),
      ]);
      setSummary(sumRes.data);
      setOrdersTrend(trendRes.data);
      setTopProducts(topRes.data);
      setCategoryRevenue(catRes.data);
    } catch (e) { console.error(e); }
  };

  // ===== Product CRUD =====
  const onProductSubmit = async (data) => {
    try {
      setImageUploading(true);
      let imageUrl = data.image; // fallback

      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        const uploadRes = await uploadImage(formData);
        imageUrl = uploadRes.data.url;
      }

      if (!imageUrl && !editingProduct?.image) {
        Swal.fire({ icon: 'error', title: 'Error', text: 'Please provide an image', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373' });
        setImageUploading(false);
        return;
      }

      const productData = { ...data, image: imageUrl || editingProduct?.image, price: parseFloat(data.price), stock: parseInt(data.stock) || 99, adminEmail: user?.email };
      if (editingProduct) {
        await updateProduct(editingProduct._id, productData);
        Swal.fire({ icon: 'success', title: 'Product Updated!', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373', timer: 1500, showConfirmButton: false });
      } else {
        await createProduct(productData);
        Swal.fire({ icon: 'success', title: 'Product Added!', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373', timer: 1500, showConfirmButton: false });
      }
      reset(); setEditingProduct(null); setImageFile(null); fetchProducts(); fetchActivity();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.message || 'Failed', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373' });
    } finally {
      setImageUploading(false);
    }
  };

  const handleEditProduct = (p) => {
    setEditingProduct(p);
    setImageFile(null);
    setValue('name', p.name); setValue('description', p.description); setValue('price', p.price);
    setValue('category', p.category); setValue('status', p.status);
    setValue('stock', p.stock);
    setActiveTab('add-product');
  };

  const handleDeleteProduct = async (id) => {
    const r = await Swal.fire({ title: 'Delete Product?', text: 'This cannot be undone', icon: 'warning', showCancelButton: true, confirmButtonText: 'Delete', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#EF5350', cancelButtonColor: '#D4A373' });
    if (r.isConfirmed) {
      try { await deleteProduct(id, user?.email); fetchProducts(); fetchActivity(); Swal.fire({ icon: 'success', title: 'Deleted!', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373', timer: 1500, showConfirmButton: false }); }
      catch { Swal.fire({ icon: 'error', title: 'Error', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373' }); }
    }
  };

  const handleStockAdjust = async (id, amount) => {
    try { await adjustStock(id, amount, user?.email); fetchProducts(); fetchActivity(); } catch (e) { console.error(e); }
  };

  // ===== Bulk Upload =====
  const handleBulkUpload = async () => {
    if (!uploadFile) return;
    setUploading(true); setUploadResult(null);
    try {
      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('adminEmail', user?.email || '');
      const res = await bulkUploadProducts(formData);
      setUploadResult(res.data);
      fetchProducts(); fetchActivity();
      Swal.fire({ icon: 'success', title: 'Upload Complete!', text: res.data.message, background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373' });
    } catch (err) {
      setUploadResult({ message: err.response?.data?.message || 'Upload failed', imported: 0, skipped: 0, errors: [] });
      Swal.fire({ icon: 'error', title: 'Upload Failed', text: err.response?.data?.message || 'Error', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373' });
    }
    setUploading(false);
  };

  // ===== Orders =====
  const handleUpdateOrderStatus = async (id, status) => {
    try { await updateOrderStatus(id, status, user?.email); fetchOrders(); fetchActivity(); Swal.fire({ icon: 'success', title: `Status → ${status}`, background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373', timer: 1200, showConfirmButton: false }); }
    catch (e) { console.error(e); }
  };

  // ===== Users =====
  const onUserSubmit = async (data) => {
    try {
      if (editingUser) {
        await updateUser(editingUser._id, data);
        Swal.fire({ icon: 'success', title: 'User Updated!', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373', timer: 1500, showConfirmButton: false });
      } else {
        await createUser(data);
        Swal.fire({ icon: 'success', title: 'User Created!', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373', timer: 1500, showConfirmButton: false });
      }
      resetUser();
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.message || 'Failed', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373' });
    }
  };

  const handleEditUser = (u) => {
    setEditingUser(u);
    setUserValue('displayName', u.displayName);
    setUserValue('email', u.email);
    setUserValue('role', u.role);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteUser = async (id) => {
    const r = await Swal.fire({ title: 'Delete User?', text: 'This cannot be undone', icon: 'warning', showCancelButton: true, confirmButtonText: 'Delete', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#EF5350', cancelButtonColor: '#D4A373' });
    if (r.isConfirmed) {
      try { await deleteUser(id); fetchUsers(); Swal.fire({ icon: 'success', title: 'Deleted!', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373', timer: 1500, showConfirmButton: false }); }
      catch { Swal.fire({ icon: 'error', title: 'Error', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373' }); }
    }
  };

  // ===== Coupons =====
  const onCouponSubmit = async (data) => {
    try {
      const couponData = {
        ...data,
        value: parseFloat(data.value),
        minPurchase: parseFloat(data.minPurchase) || 0,
        maxUses: parseInt(data.maxUses) || -1,
        expiresAt: data.expiresAt || null,
        adminEmail: user?.email,
      };
      await createCoupon(couponData);
      resetCoupon(); fetchCoupons(); fetchActivity();
      Swal.fire({ icon: 'success', title: 'Coupon Created!', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373', timer: 1500, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.message || 'Failed', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373' });
    }
  };

  const handleToggleCoupon = async (id) => { try { await toggleCoupon(id, user?.email); fetchCoupons(); fetchActivity(); } catch { /* err */ } };

  const handleDeleteCoupon = async (id) => {
    const r = await Swal.fire({ title: 'Delete Coupon?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Delete', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#EF5350', cancelButtonColor: '#D4A373' });
    if (r.isConfirmed) { try { await deleteCoupon(id, user?.email); fetchCoupons(); fetchActivity(); } catch { /* err */ } }
  };

  const getStatusBadge = (status) => ({ pending: 'badge-pending', approved: 'badge-approved', shipped: 'badge-shipped', delivered: 'badge-delivered' }[status] || 'badge-pending');

  const getActionIcon = (action) => {
    const map = { product_created: 'fa-plus', product_updated: 'fa-pen', product_deleted: 'fa-trash', stock_adjusted: 'fa-boxes-stacked', bulk_upload: 'fa-file-import', product_exported: 'fa-download', order_status_changed: 'fa-truck', user_promoted: 'fa-shield-halved', coupon_created: 'fa-ticket', coupon_toggled: 'fa-toggle-on', coupon_deleted: 'fa-tag' };
    return map[action] || 'fa-circle-info';
  };

  const getActionColor = (action) => {
    if (action.includes('delete')) return 'var(--color-danger)';
    if (action.includes('create') || action.includes('upload')) return 'var(--color-success)';
    if (action.includes('update') || action.includes('toggle') || action.includes('adjust')) return 'var(--color-info)';
    return 'var(--color-primary)';
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="chart-tooltip">
          <p className="chart-tooltip-label">{label}</p>
          {payload.map((p, i) => (
            <p key={i} style={{ color: p.color }}>{p.name}: {p.name === 'revenue' ? `$${p.value.toFixed(2)}` : p.value}</p>
          ))}
        </div>
      );
    }
    return null;
  };

  // ===== TABS CONFIG =====
  const tabs = [
    { key: 'analytics', icon: 'fa-chart-line', label: 'Analytics' },
    { key: 'products', icon: 'fa-box', label: 'Products' },
    { key: 'add-product', icon: 'fa-plus', label: editingProduct ? 'Edit Product' : 'Add Product' },
    { key: 'bulk-upload', icon: 'fa-file-import', label: 'Bulk Upload' },
    { key: 'orders', icon: 'fa-shopping-bag', label: 'Orders' },
    { key: 'users', icon: 'fa-users', label: 'Users' },
    { key: 'coupons', icon: 'fa-ticket', label: 'Coupons' },
    { key: 'activity', icon: 'fa-clock-rotate-left', label: 'Activity' },
  ];

  return (
    <div className="dashboard-page">
      <div className="container">
        <Fade direction="up" triggerOnce>
          <div className="dashboard-header">
            <div className="dashboard-user-info">
              <div className="dashboard-avatar-placeholder admin-badge-avatar">
                <i className="fa-solid fa-shield-halved"></i>
              </div>
              <div>
                <h1>Admin Dashboard</h1>
                <p>Welcome, {user?.displayName || 'Admin'}</p>
              </div>
            </div>
            {summary && (
              <div className="admin-stats">
                <div className="admin-stat glass-card"><span className="admin-stat-num">{products.length}</span><span className="admin-stat-label">Products</span></div>
                <div className="admin-stat glass-card"><span className="admin-stat-num">{orders.length}</span><span className="admin-stat-label">Orders</span></div>
                <div className="admin-stat glass-card"><span className="admin-stat-num">{users.length}</span><span className="admin-stat-label">Users</span></div>
                <div className="admin-stat glass-card" style={{ borderColor: summary.lowStockProducts > 0 ? 'var(--color-warning)' : undefined }}>
                  <span className="admin-stat-num" style={{ color: summary.lowStockProducts > 0 ? 'var(--color-warning)' : undefined }}>{summary.lowStockProducts}</span>
                  <span className="admin-stat-label">Low Stock</span>
                </div>
              </div>
            )}
          </div>
        </Fade>

        {/* Tabs */}
        <div className="dashboard-tabs">
          {tabs.map((tab) => (
            <button key={tab.key} className={`dash-tab ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => { if (tab.key !== 'add-product') { setEditingProduct(null); reset(); } setActiveTab(tab.key); }}
              id={`admin-tab-${tab.key}`}>
              <i className={`fa-solid ${tab.icon}`}></i> {tab.label}
            </button>
          ))}
        </div>

        <div className="dashboard-content">

          {/* ===== ANALYTICS TAB ===== */}
          {activeTab === 'analytics' && summary && (
            <Fade triggerOnce>
              <div className="analytics-section">
                {/* KPI Cards */}
                <div className="kpi-grid">
                  <div className="kpi-card glass-card">
                    <div className="kpi-icon" style={{ background: 'rgba(76, 175, 80, 0.15)', color: 'var(--color-success)' }}><i className="fa-solid fa-dollar-sign"></i></div>
                    <div><span className="kpi-value">${summary.totalRevenue?.toFixed(2)}</span><span className="kpi-label">Total Revenue</span></div>
                  </div>
                  <div className="kpi-card glass-card">
                    <div className="kpi-icon" style={{ background: 'rgba(212, 163, 115, 0.15)', color: 'var(--color-primary)' }}><i className="fa-solid fa-chart-simple"></i></div>
                    <div><span className="kpi-value">${summary.todaysRevenue?.toFixed(2)}</span><span className="kpi-label">Today&apos;s Revenue</span></div>
                  </div>
                  <div className="kpi-card glass-card">
                    <div className="kpi-icon" style={{ background: 'rgba(66, 165, 245, 0.15)', color: 'var(--color-info)' }}><i className="fa-solid fa-receipt"></i></div>
                    <div><span className="kpi-value">${summary.avgOrderValue?.toFixed(2)}</span><span className="kpi-label">Avg Order Value</span></div>
                  </div>
                  <div className="kpi-card glass-card">
                    <div className="kpi-icon" style={{ background: 'rgba(255, 152, 0, 0.15)', color: 'var(--color-warning)' }}><i className="fa-solid fa-clock"></i></div>
                    <div><span className="kpi-value">{summary.pendingOrders}</span><span className="kpi-label">Pending Orders</span></div>
                  </div>
                </div>

                {/* Charts Row */}
                <div className="charts-grid">
                  <div className="chart-card glass-card">
                    <h4>Order Trends (30 Days)</h4>
                    <ResponsiveContainer width="100%" height={280}>
                      <LineChart data={ordersTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="date" tick={{ fill: '#8A8A9A', fontSize: 11 }} tickFormatter={(d) => d.slice(5)} />
                        <YAxis tick={{ fill: '#8A8A9A', fontSize: 11 }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        <Line type="monotone" dataKey="orders" stroke="#D4A373" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="revenue" stroke="#4CAF50" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="chart-card glass-card">
                    <h4>Revenue by Category</h4>
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie data={categoryRevenue} dataKey="revenue" nameKey="category" cx="50%" cy="50%" outerRadius={100} label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}>
                          {categoryRevenue.map((_, i) => (<Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />))}
                        </Pie>
                        <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Top Products */}
                {topProducts.length > 0 && (
                  <div className="chart-card glass-card" style={{ marginTop: 'var(--space-lg)' }}>
                    <h4>Top Selling Products</h4>
                    <ResponsiveContainer width="100%" height={Math.max(200, topProducts.length * 40)}>
                      <BarChart data={topProducts} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis type="number" tick={{ fill: '#8A8A9A', fontSize: 11 }} />
                        <YAxis type="category" dataKey="name" width={140} tick={{ fill: '#C4B89C', fontSize: 12 }} />
                        <Tooltip formatter={(v, name) => name === 'totalRevenue' ? `$${v.toFixed(2)}` : v} />
                        <Legend />
                        <Bar dataKey="totalQty" name="Qty Sold" fill="#D4A373" radius={[0, 4, 4, 0]} />
                        <Bar dataKey="totalRevenue" name="Revenue" fill="#E07A5F" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </Fade>
          )}

          {/* ===== PRODUCTS TAB ===== */}
          {activeTab === 'products' && (
            <div>
              <div className="products-toolbar">
                <span className="product-count">{products.length} products</span>
                <a href={exportProductsUrl(user?.email)} className="btn-outline export-btn" download id="export-products-btn">
                  <i className="fa-solid fa-download"></i> Export Excel
                </a>
              </div>
              <div className="admin-table-wrapper">
                <table className="admin-table" id="products-table">
                  <thead>
                    <tr>
                      <th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p._id}>
                        <td><img src={p.image} alt={p.name} className="table-thumb" /></td>
                        <td>{p.name}</td>
                        <td>{p.category}</td>
                        <td>${p.price?.toFixed(2)}</td>
                        <td>
                          <div className="stock-control">
                            <button className="stock-btn" onClick={() => handleStockAdjust(p._id, -1)} title="Decrease">−</button>
                            <span className={`stock-value ${p.stock <= 10 && p.stock > 0 ? 'stock-low' : ''} ${p.stock === 0 ? 'stock-out' : ''}`}>{p.stock}</span>
                            <button className="stock-btn" onClick={() => handleStockAdjust(p._id, 1)} title="Increase">+</button>
                          </div>
                        </td>
                        <td>
                          <span className={`badge-status ${p.status === 'available' ? 'badge-delivered' : 'badge-pending'}`}>{p.status}</span>
                          {p.stock <= 10 && p.stock > 0 && <span className="low-stock-badge">⚠️ Low</span>}
                        </td>
                        <td>
                          <div className="table-actions">
                            <button className="action-btn edit-btn" onClick={() => handleEditProduct(p)} title="Edit"><i className="fa-solid fa-pen-to-square"></i></button>
                            <button className="action-btn delete-btn" onClick={() => handleDeleteProduct(p._id)} title="Delete"><i className="fa-solid fa-trash-can"></i></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {products.length === 0 && <div className="dashboard-empty" style={{ padding: '40px 0' }}><h3>No products yet</h3></div>}
              </div>
            </div>
          )}

          {/* ===== ADD/EDIT PRODUCT TAB ===== */}
          {activeTab === 'add-product' && (
            <Fade triggerOnce>
              <div className="admin-form-card glass-card">
                <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                <form onSubmit={handleSubmit(onProductSubmit)} id="product-form">
                  <div className="admin-form-grid">
                    <div className="form-group">
                      <label className="form-label">Product Name</label>
                      <input type="text" className="form-input" placeholder="Lavender Dreams" {...register('name', { required: 'Required' })} id="product-name" />
                      {errors.name && <span className="form-error">{errors.name.message}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Price ($)</label>
                      <input type="number" step="0.01" className="form-input" placeholder="29.99" {...register('price', { required: 'Required', min: { value: 0.01, message: 'Must be positive' } })} id="product-price" />
                      {errors.price && <span className="form-error">{errors.price.message}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Category</label>
                      <select className="form-input" {...register('category', { required: 'Required' })} id="product-category">
                        <option value="">Select</option>
                        {['soy', 'beeswax', 'pillar', 'votive', 'taper', 'scented', 'decorative'].map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                      </select>
                      {errors.category && <span className="form-error">{errors.category.message}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Stock Quantity</label>
                      <input type="number" className="form-input" placeholder="99" {...register('stock')} id="product-stock" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Status</label>
                      <select className="form-input" {...register('status')} id="product-status">
                        <option value="available">Available</option>
                        <option value="out-of-stock">Out of Stock</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group" style={{ marginBottom: 'var(--space-md)' }}>
                    <label className="form-label">Product Image</label>
                    <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'center' }}>
                      {(editingProduct?.image || imageFile) && (
                        <img 
                          src={imageFile ? URL.createObjectURL(imageFile) : editingProduct?.image} 
                          alt="Preview" 
                          style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} 
                        />
                      )}
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="form-input" 
                        onChange={(e) => setImageFile(e.target.files[0])} 
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea className="form-input" rows="4" placeholder="Describe the candle..." {...register('description', { required: 'Required' })} id="product-description"></textarea>
                    {errors.description && <span className="form-error">{errors.description.message}</span>}
                  </div>
                  <div className="admin-form-actions">
                    <button type="submit" className="btn-primary-custom" disabled={imageUploading} id="save-product-btn">
                      <i className={`fa-solid fa-${imageUploading ? 'spinner fa-spin' : (editingProduct ? 'save' : 'plus')}`}></i> 
                      {imageUploading ? ' Uploading...' : (editingProduct ? ' Update Product' : ' Add Product')}
                    </button>
                    {editingProduct && <button type="button" className="btn-outline" onClick={() => { setEditingProduct(null); reset(); setImageFile(null); }}>Cancel</button>}
                  </div>
                </form>
              </div>
            </Fade>
          )}

          {/* ===== BULK UPLOAD TAB ===== */}
          {activeTab === 'bulk-upload' && (
            <Fade triggerOnce>
              <div className="bulk-upload-section">
                <div className="admin-form-card glass-card">
                  <h3><i className="fa-solid fa-file-import"></i> Bulk Product Upload</h3>
                  <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-lg)' }}>
                    Upload an Excel (.xlsx) or CSV file to import products in bulk.
                  </p>

                  <div className="upload-template-info glass-card" style={{ padding: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
                    <h5 style={{ marginBottom: 'var(--space-sm)' }}>📋 Required Columns:</h5>
                    <code style={{ color: 'var(--color-primary)', fontSize: '0.85rem' }}>
                      name, description, price, image, category, status (optional), stock (optional)
                    </code>
                    <p style={{ fontSize: '0.8rem', marginTop: 'var(--space-sm)', color: 'var(--color-text-muted)' }}>
                      Categories: soy, beeswax, pillar, votive, taper, scented, decorative
                    </p>
                  </div>

                  <div
                    className={`upload-dropzone ${uploadFile ? 'has-file' : ''}`}
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => { e.preventDefault(); setUploadFile(e.dataTransfer.files[0]); setUploadResult(null); }}
                    id="upload-dropzone"
                  >
                    <input type="file" ref={fileInputRef} accept=".xlsx,.xls,.csv" style={{ display: 'none' }}
                      onChange={(e) => { setUploadFile(e.target.files[0]); setUploadResult(null); }} id="file-input" />
                    {uploadFile ? (
                      <div className="upload-file-info">
                        <i className="fa-solid fa-file-excel" style={{ fontSize: '2rem', color: 'var(--color-success)' }}></i>
                        <span>{uploadFile.name}</span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>({(uploadFile.size / 1024).toFixed(1)} KB)</span>
                      </div>
                    ) : (
                      <div className="upload-placeholder">
                        <i className="fa-solid fa-cloud-arrow-up" style={{ fontSize: '2.5rem', color: 'var(--color-primary)' }}></i>
                        <p>Drag & drop your file here or <strong>click to browse</strong></p>
                        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>.xlsx, .xls, or .csv — Max 10MB</span>
                      </div>
                    )}
                  </div>

                  <div className="admin-form-actions" style={{ marginTop: 'var(--space-lg)' }}>
                    <button className="btn-primary-custom" onClick={handleBulkUpload} disabled={!uploadFile || uploading} id="upload-btn">
                      <i className={`fa-solid fa-${uploading ? 'spinner fa-spin' : 'upload'}`}></i> {uploading ? 'Uploading...' : 'Import Products'}
                    </button>
                    {uploadFile && <button className="btn-outline" onClick={() => { setUploadFile(null); setUploadResult(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}>Clear</button>}
                  </div>

                  {/* Upload Results */}
                  {uploadResult && (
                    <div className="upload-results" style={{ marginTop: 'var(--space-xl)' }}>
                      <div className="upload-results-summary">
                        <div className="result-badge result-success"><i className="fa-solid fa-check"></i> {uploadResult.imported} imported</div>
                        {uploadResult.skipped > 0 && <div className="result-badge result-warning"><i className="fa-solid fa-triangle-exclamation"></i> {uploadResult.skipped} skipped</div>}
                      </div>
                      {uploadResult.errors?.length > 0 && (
                        <div className="upload-errors">
                          <h5>Skipped Rows:</h5>
                          {uploadResult.errors.map((err, i) => (
                            <div key={i} className="upload-error-item">
                              <span className="error-row">Row {err.row}</span>
                              <span className="error-reason">{err.reason}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </Fade>
          )}

          {/* ===== ORDERS TAB ===== */}
          {activeTab === 'orders' && (
            <div className="admin-table-wrapper">
              <table className="admin-table" id="orders-table">
                <thead>
                  <tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td className="order-id-cell">#{order._id?.slice(-8).toUpperCase()}</td>
                      <td><div>{order.userName}</div><small style={{ color: 'var(--color-text-muted)' }}>{order.userEmail}</small></td>
                      <td>{order.products?.length} item(s)</td>
                      <td>${order.totalPrice?.toFixed(2)}</td>
                      <td><span className={`badge-status ${getStatusBadge(order.status)}`}>{order.status}</span></td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td>
                        <select className="form-input status-select" value={order.status} onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}>
                          <option value="pending">Pending</option><option value="approved">Approved</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {orders.length === 0 && <div className="dashboard-empty" style={{ padding: '40px 0' }}><h3>No orders yet</h3></div>}
            </div>
          )}

          {/* ===== USERS TAB ===== */}
          {activeTab === 'users' && (
            <Fade triggerOnce>
              <div className="users-section">
                {/* Create/Edit User Form */}
                <div className="admin-form-card glass-card" style={{ marginBottom: 'var(--space-xl)' }}>
                  <h3><i className={`fa-solid fa-${editingUser ? 'pen' : 'user-plus'}`}></i> {editingUser ? 'Edit User' : 'Create User'}</h3>
                  <form onSubmit={handleUserSubmit(onUserSubmit)} id="user-form">
                    <div className="admin-form-grid">
                      <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input type="text" className="form-input" placeholder="John Doe"
                          {...registerUser('displayName', { required: 'Required' })} id="user-name" />
                        {userErrors.displayName && <span className="form-error">{userErrors.displayName.message}</span>}
                      </div>
                      <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input type="email" className="form-input" placeholder="john@example.com"
                          {...registerUser('email', { required: 'Required', pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' } })} id="user-email" disabled={!!editingUser} />
                        {userErrors.email && <span className="form-error">{userErrors.email.message}</span>}
                      </div>
                      <div className="form-group">
                        <label className="form-label">Role</label>
                        <select className="form-input" {...registerUser('role', { required: 'Required' })} id="user-role">
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>
                    </div>
                    <div className="admin-form-actions">
                      <button type="submit" className="btn-primary-custom" id="create-user-btn">
                        <i className={`fa-solid fa-${editingUser ? 'save' : 'plus'}`}></i> {editingUser ? 'Save Changes' : 'Create User'}
                      </button>
                      {editingUser && <button type="button" className="btn-outline" onClick={() => { setEditingUser(null); resetUser(); }}>Cancel</button>}
                    </div>
                  </form>
                </div>

                <div className="admin-table-wrapper">
                  <table className="admin-table" id="users-table">
                    <thead><tr><th>Avatar</th><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr></thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u._id}>
                          <td>{u.photoURL ? <img src={u.photoURL} alt={u.displayName} className="table-avatar" /> : <div className="table-avatar-placeholder">{u.displayName?.charAt(0)?.toUpperCase()}</div>}</td>
                          <td>{u.displayName}</td>
                          <td>{u.email}</td>
                          <td><span className={`badge-status ${u.role === 'admin' ? 'badge-delivered' : 'badge-approved'}`}>{u.role}</span></td>
                          <td style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                          <td>
                            <div className="table-actions">
                              <button className="action-btn edit-btn" onClick={() => handleEditUser(u)} title="Edit"><i className="fa-solid fa-pen-to-square"></i></button>
                              <button className="action-btn delete-btn" onClick={() => handleDeleteUser(u._id)} title="Delete" disabled={u.email === user?.email}><i className="fa-solid fa-trash-can"></i></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {users.length === 0 && <div className="dashboard-empty" style={{ padding: '40px 0' }}><h3>No users found</h3></div>}
                </div>
              </div>
            </Fade>
          )}

          {/* ===== COUPONS TAB ===== */}
          {activeTab === 'coupons' && (
            <Fade triggerOnce>
              <div className="coupons-section">
                {/* Create Coupon Form */}
                <div className="admin-form-card glass-card" style={{ marginBottom: 'var(--space-xl)' }}>
                  <h3><i className="fa-solid fa-ticket"></i> Create Coupon</h3>
                  <form onSubmit={handleCouponSubmit(onCouponSubmit)} id="coupon-form">
                    <div className="admin-form-grid">
                      <div className="form-group">
                        <label className="form-label">Coupon Code</label>
                        <input type="text" className="form-input" placeholder="SUMMER20" style={{ textTransform: 'uppercase' }}
                          {...registerCoupon('code', { required: 'Required' })} id="coupon-code" />
                        {couponErrors.code && <span className="form-error">{couponErrors.code.message}</span>}
                      </div>
                      <div className="form-group">
                        <label className="form-label">Type</label>
                        <select className="form-input" {...registerCoupon('type', { required: 'Required' })} id="coupon-type">
                          <option value="percentage">Percentage (%)</option>
                          <option value="fixed">Fixed Amount ($)</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Value</label>
                        <input type="number" step="0.01" className="form-input" placeholder="20" {...registerCoupon('value', { required: 'Required', min: { value: 0.01, message: 'Must be positive' } })} id="coupon-value" />
                        {couponErrors.value && <span className="form-error">{couponErrors.value.message}</span>}
                      </div>
                      <div className="form-group">
                        <label className="form-label">Min Purchase ($)</label>
                        <input type="number" step="0.01" className="form-input" placeholder="0" {...registerCoupon('minPurchase')} id="coupon-min" />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Max Uses (-1 = unlimited)</label>
                        <input type="number" className="form-input" placeholder="-1" {...registerCoupon('maxUses')} id="coupon-max-uses" />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Expires At</label>
                        <input type="date" className="form-input" {...registerCoupon('expiresAt')} id="coupon-expires" />
                      </div>
                    </div>
                    <div className="admin-form-actions">
                      <button type="submit" className="btn-primary-custom" id="create-coupon-btn">
                        <i className="fa-solid fa-plus"></i> Create Coupon
                      </button>
                    </div>
                  </form>
                </div>

                {/* Coupons List */}
                <div className="admin-table-wrapper">
                  <table className="admin-table" id="coupons-table">
                    <thead>
                      <tr><th>Code</th><th>Type</th><th>Value</th><th>Min Purchase</th><th>Usage</th><th>Expires</th><th>Active</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {coupons.map((c) => (
                        <tr key={c._id} style={{ opacity: c.isActive ? 1 : 0.5 }}>
                          <td><code className="coupon-code-display">{c.code}</code></td>
                          <td>{c.type}</td>
                          <td>{c.type === 'percentage' ? `${c.value}%` : `$${c.value.toFixed(2)}`}</td>
                          <td>${c.minPurchase?.toFixed(2)}</td>
                          <td>{c.usedCount}{c.maxUses !== -1 ? ` / ${c.maxUses}` : ' / ∞'}</td>
                          <td style={{ fontSize: '0.8rem' }}>{c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : 'Never'}</td>
                          <td>
                            <button className={`toggle-btn ${c.isActive ? 'toggle-on' : 'toggle-off'}`} onClick={() => handleToggleCoupon(c._id)} title={c.isActive ? 'Deactivate' : 'Activate'}>
                              <i className={`fa-solid fa-toggle-${c.isActive ? 'on' : 'off'}`}></i>
                            </button>
                          </td>
                          <td>
                            <button className="action-btn delete-btn" onClick={() => handleDeleteCoupon(c._id)} title="Delete"><i className="fa-solid fa-trash-can"></i></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {coupons.length === 0 && <div className="dashboard-empty" style={{ padding: '40px 0' }}><h3>No coupons yet</h3><p>Create your first discount coupon above!</p></div>}
                </div>
              </div>
            </Fade>
          )}

          {/* ===== ACTIVITY TAB ===== */}
          {activeTab === 'activity' && (
            <Fade triggerOnce>
              <div className="activity-section">
                <div className="activity-header">
                  <h3><i className="fa-solid fa-clock-rotate-left"></i> Recent Activity</h3>
                  <button className="btn-outline" onClick={fetchActivity} style={{ padding: '6px 16px', fontSize: '0.8rem' }}>
                    <i className="fa-solid fa-arrows-rotate"></i> Refresh
                  </button>
                </div>
                <div className="activity-timeline">
                  {activityLogs.length === 0 ? (
                    <div className="dashboard-empty" style={{ padding: '40px 0' }}><h3>No activity yet</h3><p>Actions will be logged here as they happen</p></div>
                  ) : (
                    activityLogs.map((log) => (
                      <div className="activity-item" key={log._id}>
                        <div className="activity-dot" style={{ background: getActionColor(log.action) }}>
                          <i className={`fa-solid ${getActionIcon(log.action)}`} style={{ fontSize: '0.6rem' }}></i>
                        </div>
                        <div className="activity-content">
                          <div className="activity-action">{log.details || log.action.replace(/_/g, ' ')}</div>
                          <div className="activity-meta">
                            <span>{log.adminEmail}</span>
                            <span>•</span>
                            <span>{new Date(log.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </Fade>
          )}

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
