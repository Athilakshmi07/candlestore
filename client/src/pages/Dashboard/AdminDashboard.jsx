import { useState, useEffect } from 'react';
import { Fade, Slide } from 'react-awesome-reveal';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import { useAuth } from '../../contexts/AuthProvider';
import {
  getProducts, createProduct, updateProduct, deleteProduct,
  getAllOrders, updateOrderStatus,
  getAllUsers, makeAdmin,
} from '../../services/api';
import './Dashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  useEffect(() => {
    fetchProducts();
    fetchOrders();
    fetchUsers();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await getProducts();
      setProducts(res.data);
    } catch (err) {
      console.error('Error:', err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await getAllOrders();
      setOrders(res.data);
    } catch (err) {
      console.error('Error:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await getAllUsers();
      setUsers(res.data);
    } catch (err) {
      console.error('Error:', err);
    }
  };

  // Product CRUD
  const onProductSubmit = async (data) => {
    try {
      const productData = { ...data, price: parseFloat(data.price) };
      if (editingProduct) {
        await updateProduct(editingProduct._id, productData);
        Swal.fire({ icon: 'success', title: 'Product Updated!', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373', timer: 1500, showConfirmButton: false });
      } else {
        await createProduct(productData);
        Swal.fire({ icon: 'success', title: 'Product Added!', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373', timer: 1500, showConfirmButton: false });
      }
      reset();
      setEditingProduct(null);
      fetchProducts();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.message || 'Operation failed', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373' });
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setValue('name', product.name);
    setValue('description', product.description);
    setValue('price', product.price);
    setValue('image', product.image);
    setValue('category', product.category);
    setValue('status', product.status);
    setActiveTab('add-product');
  };

  const handleDeleteProduct = async (id) => {
    const result = await Swal.fire({
      title: 'Delete Product?',
      text: 'This cannot be undone',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      background: '#1A1A2E',
      color: '#FAF3E0',
      confirmButtonColor: '#EF5350',
      cancelButtonColor: '#D4A373',
    });
    if (result.isConfirmed) {
      try {
        await deleteProduct(id);
        fetchProducts();
        Swal.fire({ icon: 'success', title: 'Deleted!', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373', timer: 1500, showConfirmButton: false });
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Error', text: 'Could not delete', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373' });
      }
    }
  };

  // Order status update
  const handleUpdateOrderStatus = async (id, status) => {
    try {
      await updateOrderStatus(id, status);
      fetchOrders();
      Swal.fire({ icon: 'success', title: `Status → ${status}`, background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373', timer: 1200, showConfirmButton: false });
    } catch (err) {
      console.error('Error:', err);
    }
  };

  // Make admin
  const handleMakeAdmin = async (email) => {
    const result = await Swal.fire({
      title: 'Make Admin?',
      text: `Grant admin access to ${email}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, make admin',
      background: '#1A1A2E',
      color: '#FAF3E0',
      confirmButtonColor: '#D4A373',
      cancelButtonColor: '#666',
    });
    if (result.isConfirmed) {
      try {
        await makeAdmin(email);
        fetchUsers();
        Swal.fire({ icon: 'success', title: 'Admin Granted!', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373', timer: 1500, showConfirmButton: false });
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Error', text: 'Could not update role', background: '#1A1A2E', color: '#FAF3E0', confirmButtonColor: '#D4A373' });
      }
    }
  };

  const getStatusBadge = (status) => {
    const map = { pending: 'badge-pending', approved: 'badge-approved', shipped: 'badge-shipped', delivered: 'badge-delivered' };
    return map[status] || 'badge-pending';
  };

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
            <div className="admin-stats">
              <div className="admin-stat glass-card">
                <span className="admin-stat-num">{products.length}</span>
                <span className="admin-stat-label">Products</span>
              </div>
              <div className="admin-stat glass-card">
                <span className="admin-stat-num">{orders.length}</span>
                <span className="admin-stat-label">Orders</span>
              </div>
              <div className="admin-stat glass-card">
                <span className="admin-stat-num">{users.length}</span>
                <span className="admin-stat-label">Users</span>
              </div>
            </div>
          </div>
        </Fade>

        {/* Tabs */}
        <div className="dashboard-tabs">
          {[
            { key: 'products', icon: 'fa-box', label: 'Products' },
            { key: 'add-product', icon: 'fa-plus', label: editingProduct ? 'Edit Product' : 'Add Product' },
            { key: 'orders', icon: 'fa-shopping-bag', label: 'Orders' },
            { key: 'users', icon: 'fa-users', label: 'Users' },
          ].map((tab) => (
            <button
              key={tab.key}
              className={`dash-tab ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => {
                if (tab.key !== 'add-product') { setEditingProduct(null); reset(); }
                setActiveTab(tab.key);
              }}
              id={`admin-tab-${tab.key}`}
            >
              <i className={`fa-solid ${tab.icon}`}></i> {tab.label}
            </button>
          ))}
        </div>

        <div className="dashboard-content">
          {/* Products Tab */}
          {activeTab === 'products' && (
            <div className="admin-table-wrapper">
              <table className="admin-table" id="products-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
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
                        <span className={`badge-status ${p.status === 'available' ? 'badge-delivered' : 'badge-pending'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button className="action-btn edit-btn" onClick={() => handleEditProduct(p)} title="Edit">
                            <i className="fa-solid fa-pen-to-square"></i>
                          </button>
                          <button className="action-btn delete-btn" onClick={() => handleDeleteProduct(p._id)} title="Delete">
                            <i className="fa-solid fa-trash-can"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {products.length === 0 && (
                <div className="dashboard-empty" style={{ padding: '40px 0' }}>
                  <h3>No products yet</h3>
                  <p>Add your first candle product!</p>
                </div>
              )}
            </div>
          )}

          {/* Add/Edit Product Tab */}
          {activeTab === 'add-product' && (
            <Fade triggerOnce>
              <div className="admin-form-card glass-card">
                <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                <form onSubmit={handleSubmit(onProductSubmit)} id="product-form">
                  <div className="admin-form-grid">
                    <div className="form-group">
                      <label className="form-label">Product Name</label>
                      <input type="text" className="form-input" placeholder="Lavender Dreams" {...register('name', { required: 'Name is required' })} id="product-name" />
                      {errors.name && <span className="form-error">{errors.name.message}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Price ($)</label>
                      <input type="number" step="0.01" className="form-input" placeholder="29.99" {...register('price', { required: 'Price is required', min: { value: 0.01, message: 'Must be positive' } })} id="product-price" />
                      {errors.price && <span className="form-error">{errors.price.message}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Category</label>
                      <select className="form-input" {...register('category', { required: 'Category is required' })} id="product-category">
                        <option value="">Select category</option>
                        <option value="soy">Soy</option>
                        <option value="beeswax">Beeswax</option>
                        <option value="pillar">Pillar</option>
                        <option value="votive">Votive</option>
                        <option value="taper">Taper</option>
                        <option value="scented">Scented</option>
                        <option value="decorative">Decorative</option>
                      </select>
                      {errors.category && <span className="form-error">{errors.category.message}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Status</label>
                      <select className="form-input" {...register('status')} id="product-status">
                        <option value="available">Available</option>
                        <option value="out-of-stock">Out of Stock</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Image URL</label>
                    <input type="url" className="form-input" placeholder="https://example.com/candle.jpg" {...register('image', { required: 'Image URL is required' })} id="product-image" />
                    {errors.image && <span className="form-error">{errors.image.message}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea className="form-input" rows="4" placeholder="Describe the candle..." {...register('description', { required: 'Description is required' })} id="product-description"></textarea>
                    {errors.description && <span className="form-error">{errors.description.message}</span>}
                  </div>
                  <div className="admin-form-actions">
                    <button type="submit" className="btn-primary-custom" id="save-product-btn">
                      <i className={`fa-solid fa-${editingProduct ? 'save' : 'plus'}`}></i>
                      {editingProduct ? ' Update Product' : ' Add Product'}
                    </button>
                    {editingProduct && (
                      <button type="button" className="btn-outline" onClick={() => { setEditingProduct(null); reset(); }}>
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </Fade>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="admin-table-wrapper">
              <table className="admin-table" id="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td className="order-id-cell">#{order._id?.slice(-8).toUpperCase()}</td>
                      <td>
                        <div>{order.userName}</div>
                        <small style={{ color: 'var(--color-text-muted)' }}>{order.userEmail}</small>
                      </td>
                      <td>{order.products?.length} item(s)</td>
                      <td>${order.totalPrice?.toFixed(2)}</td>
                      <td>
                        <span className={`badge-status ${getStatusBadge(order.status)}`}>{order.status}</span>
                      </td>
                      <td>
                        <select
                          className="form-input status-select"
                          value={order.status}
                          onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {orders.length === 0 && (
                <div className="dashboard-empty" style={{ padding: '40px 0' }}>
                  <h3>No orders yet</h3>
                </div>
              )}
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div className="admin-table-wrapper">
              <table className="admin-table" id="users-table">
                <thead>
                  <tr>
                    <th>Avatar</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>
                        {u.photoURL ? (
                          <img src={u.photoURL} alt={u.displayName} className="table-avatar" />
                        ) : (
                          <div className="table-avatar-placeholder">{u.displayName?.charAt(0)?.toUpperCase()}</div>
                        )}
                      </td>
                      <td>{u.displayName}</td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`badge-status ${u.role === 'admin' ? 'badge-delivered' : 'badge-approved'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td>
                        {u.role !== 'admin' ? (
                          <button
                            className="btn-primary-custom"
                            style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                            onClick={() => handleMakeAdmin(u.email)}
                          >
                            <i className="fa-solid fa-shield-halved"></i> Make Admin
                          </button>
                        ) : (
                          <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Admin</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {users.length === 0 && (
                <div className="dashboard-empty" style={{ padding: '40px 0' }}>
                  <h3>No users found</h3>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
