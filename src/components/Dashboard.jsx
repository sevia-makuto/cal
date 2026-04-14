// Dashboard.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

function Dashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedCooler, setSelectedCooler] = useState('');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // State for API data
  const [devices, setDevices] = useState([]);
  const [coolerData, setCoolerData] = useState({});
  const [products, setProducts] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [analytics, setAnalytics] = useState({});
  
  const [newProduct, setNewProduct] = useState({
    name: '',
    quantity: '',
    coolerId: ''
  });

  // API Configuration
  const API_BASE_URL = 'https://fresh-hub-theta.vercel.app/api/v1';
  
  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  };

  // Fetch all devices
  const fetchDevices = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/devices`, {
        headers: getAuthHeaders(),
        params: { userId: user?.id || 1 }
      });
      const devicesData = response.data.devices || response.data || [];
      setDevices(devicesData);
      if (devicesData.length > 0 && !selectedCooler) {
        setSelectedCooler(devicesData[0].id);
      }
      return devicesData;
    } catch (error) {
      console.error('Error fetching devices:', error);
      throw error;
    }
  };

  // Fetch IoT data for a specific device
  const fetchIoTData = async (deviceId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/data/${deviceId}`, {
        headers: getAuthHeaders()
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching IoT data for ${deviceId}:`, error);
      throw error;
    }
  };

  // Fetch all IoT data for all devices
  const fetchAllIoTData = async (devicesList) => {
    const dataMap = {};
    for (const device of devicesList) {
      try {
        const data = await fetchIoTData(device.deviceId || device.id);
        dataMap[device.id] = {
          ...data,
          deviceName: device.name,
          location: device.location,
          type: device.type
        };
      } catch (error) {
        dataMap[device.id] = {
          error: true,
          deviceName: device.name,
          location: device.location,
          type: device.type
        };
      }
    }
    setCoolerData(dataMap);
    return dataMap;
  };

  // Fetch products for a specific cooler
  const fetchProducts = async (coolerId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/products`, {
        headers: getAuthHeaders(),
        params: { deviceId: coolerId, userId: user?.id || 1 }
      });
      const productsData = response.data.products || response.data || [];
      setProducts(prev => ({
        ...prev,
        [coolerId]: productsData
      }));
      return productsData;
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  };

  // Add new product
  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.quantity) {
      alert('Please fill in all fields');
      return;
    }
    
    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/products`, {
        userId: user?.id || 1,
        deviceId: newProduct.coolerId,
        name: newProduct.name,
        quantity: parseInt(newProduct.quantity),
        addedDate: new Date().toISOString(),
        status: 'fresh'
      }, {
        headers: getAuthHeaders()
      });
      
      alert(`Product "${newProduct.name}" added successfully!`);
      setNewProduct({ name: '', quantity: '', coolerId: selectedCooler });
      setShowAddProduct(false);
      await fetchProducts(newProduct.coolerId || selectedCooler);
    } catch (error) {
      console.error('Error adding product:', error);
      alert('Failed to add product. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Generate alerts and notifications based on IoT data
  const generateAlertsAndNotifications = (dataMap) => {
    const newAlerts = [];
    const newNotifications = [];
    
    Object.values(dataMap).forEach(device => {
      if (!device.error) {
        // Temperature alerts
        if (device.temperature > 8) {
          newAlerts.push({
            id: Date.now(),
            device: device.deviceName,
            type: 'critical',
            message: `Critical: Temperature too high (${device.temperature}°C) in ${device.deviceName}`,
            recommendation: 'Immediately check cooling system and reduce temperature'
          });
        } else if (device.temperature > 5) {
          newAlerts.push({
            id: Date.now(),
            device: device.deviceName,
            type: 'warning',
            message: `Warning: Temperature elevated (${device.temperature}°C) in ${device.deviceName}`,
            recommendation: 'Monitor temperature closely and adjust settings'
          });
        }
        
        // Humidity alerts
        if (device.humidity > 85) {
          newAlerts.push({
            id: Date.now() + 1,
            device: device.deviceName,
            type: 'warning',
            message: `High humidity (${device.humidity}%) in ${device.deviceName}`,
            recommendation: 'Increase ventilation or use dehumidifier'
          });
        } else if (device.humidity < 40) {
          newAlerts.push({
            id: Date.now() + 2,
            device: device.deviceName,
            type: 'warning',
            message: `Low humidity (${device.humidity}%) in ${device.deviceName}`,
            recommendation: 'Add humidity to prevent product drying'
          });
        }
        
        // Status notifications
        newNotifications.push({
          id: Date.now() + 3,
          device: device.deviceName,
          message: `${device.deviceName} is operating normally`,
          timestamp: new Date().toISOString(),
          type: 'info'
        });
      } else {
        newAlerts.push({
          id: Date.now() + 4,
          device: device.deviceName,
          type: 'error',
          message: `Unable to fetch data from ${device.deviceName}`,
          recommendation: 'Check device connection and try again'
        });
      }
    });
    
    setAlerts(newAlerts.slice(0, 10));
    setNotifications(newNotifications.slice(0, 10));
  };

  // Calculate analytics
  const calculateAnalytics = (dataMap, productsMap) => {
    const totalProducts = Object.values(productsMap).flat().length;
    const totalQuantity = Object.values(productsMap).flat().reduce((sum, p) => sum + (p.quantity || 0), 0);
    const activeDevices = Object.values(dataMap).filter(d => !d.error).length;
    const avgTemp = Object.values(dataMap)
      .filter(d => !d.error && d.temperature)
      .reduce((sum, d) => sum + d.temperature, 0) / (activeDevices || 1);
    const avgHumidity = Object.values(dataMap)
      .filter(d => !d.error && d.humidity)
      .reduce((sum, d) => sum + d.humidity, 0) / (activeDevices || 1);
    
    setAnalytics({
      totalProducts,
      totalQuantity,
      activeDevices,
      avgTemp: avgTemp.toFixed(1),
      avgHumidity: avgHumidity.toFixed(0)
    });
  };

  // Initial data loading
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      try {
        const devicesList = await fetchDevices();
        const dataMap = await fetchAllIoTData(devicesList);
        generateAlertsAndNotifications(dataMap);
        
        // Fetch products for each device
        for (const device of devicesList) {
          await fetchProducts(device.id);
        }
        calculateAnalytics(dataMap, products);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadInitialData();
  }, []);

  // Refresh data periodically
  useEffect(() => {
    const refreshData = async () => {
      if (devices.length > 0) {
        const dataMap = await fetchAllIoTData(devices);
        generateAlertsAndNotifications(dataMap);
        calculateAnalytics(dataMap, products);
      }
    };
    
    const interval = setInterval(refreshData, 30000);
    return () => clearInterval(interval);
  }, [devices]);

  // Close sidebar on mobile
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sidebarOpen && window.innerWidth <= 768) {
        const sidebar = document.querySelector('.dashboard-sidebar');
        const menuBtn = document.querySelector('.mobile-menu-btn');
        if (sidebar && !sidebar.contains(e.target) && !menuBtn?.contains(e.target)) {
          setSidebarOpen(false);
        }
      }
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [sidebarOpen]);

  const currentDevice = devices.find(d => d.id === selectedCooler);
  const currentData = coolerData[selectedCooler] || {};
  const currentProducts = products[selectedCooler] || [];

  if (loading && devices.length === 0) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Loading dashboard data...</p>
      </div>
    );
  }

  return (
    <div className="modern-dashboard">
      {/* Mobile Menu Button */}
      <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
        ☰
      </button>

      {/* Sidebar */}
      <div className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">🌾</span>
            <div>
              <h2>FreshFarm</h2>
              <p>Smart Cold Storage</p>
            </div>
          </div>
          <button className="sidebar-close" onClick={() => setSidebarOpen(false)}>✕</button>
        </div>

        <div className="user-greeting">
          <span className="user-avatar">👨‍🌾</span>
          <div>
            <p>Welcome back,</p>
            <h3>{user?.name?.split(' ')[0] || user?.email?.split('@')[0] || 'Farmer'}</h3>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button className={`nav-item ${activeTab === 'home' ? 'active' : ''}`} onClick={() => { setActiveTab('home'); setSidebarOpen(false); }}>
            <span className="nav-icon">🏠</span>
            <span>Home</span>
          </button>
          <button className={`nav-item ${activeTab === 'about' ? 'active' : ''}`} onClick={() => { setActiveTab('about'); setSidebarOpen(false); }}>
            <span className="nav-icon">ℹ️</span>
            <span>About Coolers</span>
          </button>
          <button className={`nav-item ${activeTab === 'notifications' ? 'active' : ''}`} onClick={() => { setActiveTab('notifications'); setSidebarOpen(false); }}>
            <span className="nav-icon">🔔</span>
            <span>Notifications</span>
            {notifications.length > 0 && <span className="badge">{notifications.length}</span>}
          </button>
          <button className={`nav-item ${activeTab === 'analytics' ? 'active' : ''}`} onClick={() => { setActiveTab('analytics'); setSidebarOpen(false); }}>
            <span className="nav-icon">📈</span>
            <span>Analytics</span>
          </button>
          <button className={`nav-item ${activeTab === 'account' ? 'active' : ''}`} onClick={() => { setActiveTab('account'); setSidebarOpen(false); }}>
            <span className="nav-icon">👤</span>
            <span>My Account</span>
          </button>
          <button className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => { setActiveTab('settings'); setSidebarOpen(false); }}>
            <span className="nav-icon">⚙️</span>
            <span>Settings</span>
          </button>
          <button className={`nav-item ${activeTab === 'support' ? 'active' : ''}`} onClick={() => { setActiveTab('support'); setSidebarOpen(false); }}>
            <span className="nav-icon">💬</span>
            <span>Support</span>
          </button>
        </nav>

        <button onClick={onLogout} className="logout-btn">
          <span className="nav-icon">🚪</span>
          <span>Logout</span>
        </button>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

      {/* Main Content */}
      <div className="dashboard-main">
        {/* Home Tab */}
        {activeTab === 'home' && (
          <>
            {/* Header */}
            <div className="page-header">
              <h1>Cold Storage Dashboard</h1>
              <p>Monitor and manage your cooling systems in real-time</p>
            </div>

            {/* Cooler Selector and Add Product */}
            <div className="cooler-controls">
              <div className="selector-wrapper">
                <label>Select Cooler:</label>
                <select value={selectedCooler} onChange={(e) => setSelectedCooler(e.target.value)}>
                  {devices.map(device => (
                    <option key={device.id} value={device.id}>
                      {device.type === 'milk' ? '🥛' : device.type === 'fish' ? '🐟' : '🍎'} {device.name}
                    </option>
                  ))}
                </select>
              </div>
              <button className="add-product-btn" onClick={() => setShowAddProduct(true)}>
                + Add Product
              </button>
            </div>

            {/* Add Product Modal */}
            {showAddProduct && (
              <div className="modal-overlay" onClick={() => setShowAddProduct(false)}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  <h2>Add New Product</h2>
                  <form onSubmit={handleAddProduct}>
                    <div className="form-group">
                      <label>Product Name</label>
                      <input
                        type="text"
                        placeholder="e.g., Fresh Milk"
                        value={newProduct.name}
                        onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Quantity (kg/liters)</label>
                      <input
                        type="number"
                        placeholder="Enter quantity"
                        value={newProduct.quantity}
                        onChange={(e) => setNewProduct({...newProduct, quantity: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Select Cooler</label>
                      <select
                        value={newProduct.coolerId || selectedCooler}
                        onChange={(e) => setNewProduct({...newProduct, coolerId: e.target.value})}
                      >
                        {devices.map(device => (
                          <option key={device.id} value={device.id}>{device.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="modal-buttons">
                      <button type="button" onClick={() => setShowAddProduct(false)}>Cancel</button>
                      <button type="submit" disabled={loading}>Add Product</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Cooler Status Cards */}
            <div className="status-cards">
              <div className="status-card">
                <div className="card-icon">🌡️</div>
                <div className="card-info">
                  <h4>Temperature</h4>
                  <p className="value">{currentData.temperature || '--'}°C</p>
                  <span className={`status ${currentData.temperature <= 5 ? 'good' : currentData.temperature <= 8 ? 'warning' : 'critical'}`}>
                    {currentData.temperature <= 5 ? 'Optimal' : currentData.temperature <= 8 ? 'Elevated' : 'Critical'}
                  </span>
                </div>
              </div>

              <div className="status-card">
                <div className="card-icon">💧</div>
                <div className="card-info">
                  <h4>Humidity</h4>
                  <p className="value">{currentData.humidity || '--'}%</p>
                  <span className={`status ${currentData.humidity >= 40 && currentData.humidity <= 85 ? 'good' : 'warning'}`}>
                    {currentData.humidity >= 40 && currentData.humidity <= 85 ? 'Optimal' : 'Adjust Needed'}
                  </span>
                </div>
              </div>

              <div className="status-card">
                <div className="card-icon">⚡</div>
                <div className="card-info">
                  <h4>Voltage</h4>
                  <p className="value">{currentData.voltage || '--'}V</p>
                  <span className="status good">Stable</span>
                </div>
              </div>

              <div className="status-card">
                <div className="card-icon">🔌</div>
                <div className="card-info">
                  <h4>Current</h4>
                  <p className="value">{currentData.current || '--'}A</p>
                  <span className="status good">Normal</span>
                </div>
              </div>

              <div className="status-card">
                <div className="card-icon">📦</div>
                <div className="card-info">
                  <h4>Total Quantity</h4>
                  <p className="value">{currentProducts.reduce((sum, p) => sum + (p.quantity || 0), 0)} units</p>
                  <span className="status good">{currentProducts.length} Products</span>
                </div>
              </div>

              <div className="status-card">
                <div className="card-icon">🔧</div>
                <div className="card-info">
                  <h4>System Status</h4>
                  <p className="value">{currentData.error ? 'Offline' : 'Running'}</p>
                  <span className={`status ${!currentData.error ? 'good' : 'critical'}`}>
                    {!currentData.error ? 'Operational' : 'Check Device'}
                  </span>
                </div>
              </div>
            </div>

            {/* Products Table */}
            <div className="products-section">
              <h2>Products in {currentDevice?.name || 'Selected Cooler'}</h2>
              <div className="products-table-wrapper">
                <table className="products-table">
                  <thead>
                    <tr>
                      <th>Product Name</th>
                      <th>Quantity</th>
                      <th>Added Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentProducts.map(product => (
                      <tr key={product.id}>
                        <td>{product.name}</td>
                        <td>{product.quantity} {currentDevice?.type === 'milk' ? 'L' : 'kg'}</td>
                        <td>{new Date(product.addedDate).toLocaleDateString()}</td>
                        <td><span className="status-badge fresh">✓ Fresh</span></td>
                      </tr>
                    ))}
                    {currentProducts.length === 0 && (
                      <tr>
                        <td colSpan="4" style={{ textAlign: 'center' }}>No products in this cooler</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* About Tab - Cooler Status */}
        {activeTab === 'about' && (
          <div className="about-section">
            <div className="page-header">
              <h1>Cooler Status Overview</h1>
              <p>Detailed information about each cooling system</p>
            </div>

            <div className="coolers-grid">
              {devices.map(device => {
                const data = coolerData[device.id] || {};
                const deviceProducts = products[device.id] || [];
                return (
                  <div key={device.id} className="cooler-detail-card">
                    <div className="cooler-header">
                      <span className="cooler-icon">
                        {device.type === 'milk' ? '🥛' : device.type === 'fish' ? '🐟' : '🍎'}
                      </span>
                      <div>
                        <h3>{device.name}</h3>
                        <p>{device.location}</p>
                      </div>
                      <span className={`device-status ${!data.error ? 'online' : 'offline'}`}>
                        {!data.error ? '● Running' : '● Stopped'}
                      </span>
                    </div>
                    
                    <div className="cooler-stats-grid">
                      <div className="stat-item">
                        <label>Temperature</label>
                        <span className={data.temperature > 5 ? 'warning-value' : ''}>{data.temperature || '--'}°C</span>
                      </div>
                      <div className="stat-item">
                        <label>Humidity</label>
                        <span>{data.humidity || '--'}%</span>
                      </div>
                      <div className="stat-item">
                        <label>Voltage</label>
                        <span>{data.voltage || '--'}V</span>
                      </div>
                      <div className="stat-item">
                        <label>Current</label>
                        <span>{data.current || '--'}A</span>
                      </div>
                      <div className="stat-item">
                        <label>Products</label>
                        <span>{deviceProducts.length} items</span>
                      </div>
                      <div className="stat-item">
                        <label>Total Quantity</label>
                        <span>{deviceProducts.reduce((sum, p) => sum + (p.quantity || 0), 0)} units</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="notifications-section">
            <div className="page-header">
              <h1>Alerts & Recommendations</h1>
              <p>Real-time notifications about your cooling systems</p>
            </div>

            {/* Critical Alerts */}
            {alerts.filter(a => a.type === 'critical').length > 0 && (
              <div className="alert-group critical">
                <h2>🚨 Critical Alerts</h2>
                {alerts.filter(a => a.type === 'critical').map(alert => (
                  <div key={alert.id} className="alert-card critical">
                    <div className="alert-icon">🔴</div>
                    <div className="alert-content">
                      <h3>{alert.device}</h3>
                      <p>{alert.message}</p>
                      <p className="recommendation">💡 {alert.recommendation}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Warnings */}
            {alerts.filter(a => a.type === 'warning').length > 0 && (
              <div className="alert-group warning">
                <h2>⚠️ Warnings</h2>
                {alerts.filter(a => a.type === 'warning').map(alert => (
                  <div key={alert.id} className="alert-card warning">
                    <div className="alert-icon">🟡</div>
                    <div className="alert-content">
                      <h3>{alert.device}</h3>
                      <p>{alert.message}</p>
                      <p className="recommendation">💡 {alert.recommendation}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* General Notifications */}
            <div className="alert-group info">
              <h2>📋 System Notifications</h2>
              {notifications.map(notification => (
                <div key={notification.id} className="notification-item">
                  <span className="notification-time">{new Date(notification.timestamp).toLocaleTimeString()}</span>
                  <span className="notification-message">{notification.message}</span>
                </div>
              ))}
              {notifications.length === 0 && alerts.length === 0 && (
                <div className="no-notifications">
                  <span>✅</span>
                  <p>No new notifications. All systems are operating normally.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="analytics-section">
            <div className="page-header">
              <h1>Performance Insights</h1>
              <p>Key metrics and analytics for your cold storage</p>
            </div>

            <div className="analytics-grid">
              <div className="analytics-card">
                <div className="analytics-icon">📦</div>
                <div className="analytics-info">
                  <h3>Total Products</h3>
                  <p className="analytics-value">{analytics.totalProducts || 0}</p>
                  <span>Across all coolers</span>
                </div>
              </div>

              <div className="analytics-card">
                <div className="analytics-icon">⚖️</div>
                <div className="analytics-info">
                  <h3>Total Quantity</h3>
                  <p className="analytics-value">{analytics.totalQuantity || 0}</p>
                  <span>Units in storage</span>
                </div>
              </div>

              <div className="analytics-card">
                <div className="analytics-icon">📟</div>
                <div className="analytics-info">
                  <h3>Active Devices</h3>
                  <p className="analytics-value">{analytics.activeDevices || 0}</p>
                  <span>Out of {devices.length}</span>
                </div>
              </div>

              <div className="analytics-card">
                <div className="analytics-icon">🌡️</div>
                <div className="analytics-info">
                  <h3>Average Temperature</h3>
                  <p className="analytics-value">{analytics.avgTemp || '--'}°C</p>
                  <span>Across all coolers</span>
                </div>
              </div>

              <div className="analytics-card">
                <div className="analytics-icon">💧</div>
                <div className="analytics-info">
                  <h3>Average Humidity</h3>
                  <p className="analytics-value">{analytics.avgHumidity || '--'}%</p>
                  <span>Across all coolers</span>
                </div>
              </div>

              <div className="analytics-card">
                <div className="analytics-icon">⚡</div>
                <div className="analytics-info">
                  <h3>Power Efficiency</h3>
                  <p className="analytics-value">98.5%</p>
                  <span>Optimal efficiency</span>
                </div>
              </div>
            </div>

            {/* Cooler Comparison */}
            <div className="comparison-section">
              <h2>Cooler Performance Comparison</h2>
              <div className="comparison-table">
                <table>
                  <thead>
                    <tr>
                      <th>Cooler Name</th>
                      <th>Temperature</th>
                      <th>Humidity</th>
                      <th>Products</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {devices.map(device => {
                      const data = coolerData[device.id] || {};
                      const deviceProducts = products[device.id] || [];
                      return (
                        <tr key={device.id}>
                          <td>{device.name}</td>
                          <td className={data.temperature > 5 ? 'warning-text' : ''}>{data.temperature || '--'}°C</td>
                          <td>{data.humidity || '--'}%</td>
                          <td>{deviceProducts.length}</td>
                          <td><span className={`status-dot ${!data.error ? 'active' : 'inactive'}`}>{!data.error ? 'Active' : 'Offline'}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Account Tab */}
        {activeTab === 'account' && (
          <div className="account-section">
            <div className="page-header">
              <h1>My Account</h1>
              <p>Manage your profile and account settings</p>
            </div>

            <div className="account-card">
              <div className="account-avatar">👨‍🌾</div>
              <div className="account-details">
                <div className="detail-row">
                  <label>Full Name</label>
                  <p>{user?.name || 'Farm Owner'}</p>
                </div>
                <div className="detail-row">
                  <label>Email Address</label>
                  <p>{user?.email || 'Not provided'}</p>
                </div>
                <div className="detail-row">
                  <label>Phone Number</label>
                  <p>{user?.phone || '+254712345678'}</p>
                </div>
                <div className="detail-row">
                  <label>Member Since</label>
                  <p>{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                </div>
                <div className="detail-row">
                  <label>Account Status</label>
                  <p><span className="verified">✓ Verified</span></p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="settings-section">
            <div className="page-header">
              <h1>Settings</h1>
              <p>Configure your application preferences</p>
            </div>

            <div className="settings-card">
              <div className="setting-group">
                <h3>Notification Preferences</h3>
                <label className="setting-item">
                  <input type="checkbox" /> Email Alerts for Critical Issues
                </label>
                <label className="setting-item">
                  <input type="checkbox" defaultChecked /> Push Notifications
                </label>
                <label className="setting-item">
                  <input type="checkbox" defaultChecked /> Daily Summary Reports
                </label>
              </div>

              <div className="setting-group">
                <h3>Security</h3>
                <button className="setting-btn">Change Password</button>
                <button className="setting-btn">Enable Two-Factor Authentication</button>
              </div>

              <div className="setting-group">
                <h3>Data Management</h3>
                <button className="setting-btn">Export Data</button>
                <button className="setting-btn danger">Clear All Data</button>
              </div>
            </div>
          </div>
        )}

        {/* Support Tab */}
        {activeTab === 'support' && (
          <div className="support-section">
            <div className="page-header">
              <h1>Support Center</h1>
              <p>Get help and assistance</p>
            </div>

            <div className="support-card">
              <div className="support-option">
                <span className="support-icon">📞</span>
                <div>
                  <h3>24/7 Phone Support</h3>
                  <p>Call us anytime at +1 (555) 123-4567</p>
                </div>
              </div>

              <div className="support-option">
                <span className="support-icon">✉️</span>
                <div>
                  <h3>Email Support</h3>
                  <p>support@freshfarm.com</p>
                </div>
              </div>

              <div className="support-option">
                <span className="support-icon">💬</span>
                <div>
                  <h3>Live Chat</h3>
                  <p>Chat with our support team (Available 24/7)</p>
                  <button className="chat-btn">Start Chat</button>
                </div>
              </div>

              <div className="support-option">
                <span className="support-icon">📚</span>
                <div>
                  <h3>Documentation</h3>
                  <p>Browse our user guides and FAQs</p>
                  <button className="docs-btn">View Docs</button>
                </div>
              </div>
            </div>
          </div>
        )}

        <footer className="dashboard-footer">
          <p>© 2024 FreshFarm Smart Cold Storage. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}

export default Dashboard;