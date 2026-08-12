import React, { useState, useEffect } from 'react';

// Backend server URL
const API_BASE_URL = 'http://localhost:8000';

export default function App() {
  // --- STATE MANAGEMENT ---
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Terminal activity logs state
  const [logs, setLogs] = useState([]);

  // Form state
  const [form, setForm] = useState({
    name: '',
    price: '',
    category: '',
    description: ''
  });
  
  // Edit mode tracking
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // --- INITIAL LOAD ---
  useEffect(() => {
    // Automatically retrieve the list of products on application mount
    fetchProducts();
  }, []);

  // --- LOGGER HELPER ---
  /**
   * Adds a simulated network request and response entry into our Activity Log component.
   * Helps developers visually trace how React HTTP actions map to FastAPI responses.
   */
  const logNetworkActivity = (method, path, status, body, latency) => {
    const timestamp = new Date().toLocaleTimeString();
    const newLog = {
      id: Date.now() + Math.random(),
      timestamp,
      method,
      path,
      status,
      latency,
      body: JSON.stringify(body, null, 2)
    };
    // Keep logs sorted with newest first
    setLogs((prevLogs) => [newLog, ...prevLogs]);
  };

  // --- API OPERATIONS (HTTP METHODS DEMONSTRATION) ---

  /**
   * 1. GET /products -> Fetch all products
   * React makes a GET request to retrieve the current collection.
   */
  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    const startTime = performance.now();
    
    try {
      // React -> HTTP Request -> FastAPI (GET /products)
      const response = await fetch(`${API_BASE_URL}/products`);
      const latency = Math.round(performance.now() - startTime);
      
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Failed to fetch products');
      }
      
      const data = await response.json();
      setProducts(data);
      
      // FastAPI -> Response -> React UI
      logNetworkActivity('GET', '/products', `${response.status} ${response.statusText}`, data, latency);
    } catch (err) {
      const latency = Math.round(performance.now() - startTime);
      setError(err.message);
      logNetworkActivity('GET', '/products', 'ERR_CONNECTION', { error: err.message }, latency);
    } finally {
      setLoading(false);
    }
  };

  /**
   * 2. POST /products -> Create a product
   * React gathers form data and sends a POST request with a JSON payload.
   */
  const createProduct = async (productData) => {
    setError(null);
    const startTime = performance.now();
    
    try {
      // React -> HTTP Request -> FastAPI (POST /products with body)
      const response = await fetch(`${API_BASE_URL}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });
      const latency = Math.round(performance.now() - startTime);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to create product');
      }

      // Refresh products from backend and append to logs
      fetchProducts();
      resetForm();
      
      // FastAPI -> Response -> React UI
      logNetworkActivity('POST', '/products', `${response.status} Created`, data, latency);
    } catch (err) {
      const latency = Math.round(performance.now() - startTime);
      setError(err.message);
      logNetworkActivity('POST', '/products', 'ERR_FAILED', { error: err.message }, latency);
    }
  };

  /**
   * 3. PUT /products/{id} -> Update an existing product
   * React sends updated details along with the specific product ID in the request path.
   */
  const updateProduct = async (id, productData) => {
    setError(null);
    const startTime = performance.now();
    
    try {
      // React -> HTTP Request -> FastAPI (PUT /products/{id} with body)
      const response = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });
      const latency = Math.round(performance.now() - startTime);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to update product');
      }

      // Refresh product list and log activity
      fetchProducts();
      resetForm();
      
      // FastAPI -> Response -> React UI
      logNetworkActivity('PUT', `/products/${id}`, `${response.status} OK`, data, latency);
    } catch (err) {
      const latency = Math.round(performance.now() - startTime);
      setError(err.message);
      logNetworkActivity('PUT', `/products/${id}`, 'ERR_FAILED', { error: err.message }, latency);
    }
  };

  /**
   * 4. DELETE /products/{id} -> Delete a product
   * React issues a DELETE method request pointing to a specific product resource ID.
   */
  const deleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    setError(null);
    const startTime = performance.now();
    
    try {
      // React -> HTTP Request -> FastAPI (DELETE /products/{id})
      const response = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'DELETE',
      });
      const latency = Math.round(performance.now() - startTime);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to delete product');
      }

      // Refresh UI list and log action
      fetchProducts();
      
      // Cancel edit mode if we deleted the product currently in the edit form
      if (isEditing && editingId === id) {
        resetForm();
      }

      // FastAPI -> Response -> React UI
      logNetworkActivity('DELETE', `/products/${id}`, `${response.status} OK`, data, latency);
    } catch (err) {
      const latency = Math.round(performance.now() - startTime);
      setError(err.message);
      logNetworkActivity('DELETE', `/products/${id}`, 'ERR_FAILED', { error: err.message }, latency);
    }
  };

  // --- FORM HANDLERS ---

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'price' ? (value === '' ? '' : parseFloat(value)) : value
    }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    
    // Basic frontend validations
    if (!form.name || form.price === '' || !form.category || !form.description) {
      setError('All fields are required.');
      return;
    }
    
    if (isNaN(form.price) || form.price <= 0) {
      setError('Price must be a number greater than 0.');
      return;
    }

    const payload = {
      name: form.name,
      price: Number(form.price),
      category: form.category,
      description: form.description
    };

    if (isEditing) {
      updateProduct(editingId, payload);
    } else {
      createProduct(payload);
    }
  };

  const handleEditClick = (product) => {
    setIsEditing(true);
    setEditingId(product.id);
    setForm({
      name: product.name,
      price: product.price,
      category: product.category,
      description: product.description
    });
    // Scroll window smoothly to the form panel for a premium UI feel
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setIsEditing(false);
    setEditingId(null);
    setForm({
      name: '',
      price: '',
      category: '',
      description: ''
    });
  };

  const clearLogs = () => {
    setLogs([]);
  };

  return (
    <div className="app-container">
      {/* HEADER SECTION */}
      <header className="app-header">
        <h1 className="app-title">E-Commerce Product Manager</h1>
        <p className="app-subtitle">
          An interactive playground demonstrating REST API CRUD communications between a React (Vite) client and a FastAPI backend using in-memory data.
        </p>
      </header>

      {/* HTTP METHOD GUIDE */}
      <section className="http-guide" aria-label="HTTP Method Guide">
        <div className="guide-item">
          <span className="method-badge get">GET</span>
          <span>Retrieve Products</span>
        </div>
        <div className="guide-item">
          <span className="method-badge post">POST</span>
          <span>Add Product</span>
        </div>
        <div className="guide-item">
          <span className="method-badge put">PUT</span>
          <span>Update Product</span>
        </div>
        <div className="guide-item">
          <span className="method-badge delete">DELETE</span>
          <span>Delete Product</span>
        </div>
      </section>

      {/* ERROR ALERT DISPLAY */}
      {error && (
        <div className="alert alert-error" role="alert">
          <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: '20px', height: '20px' }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span><strong>Error:</strong> {error}</span>
        </div>
      )}

      {/* DASHBOARD LAYOUT */}
      <main className="dashboard-grid">
        
        {/* SIDEBAR: CONTROL PANEL & NETWORK LOGGER */}
        <aside className="control-panel">
          
          {/* DYNAMIC FORM: CREATE / EDIT PRODUCT */}
          <div className="panel">
            <h2 className="panel-title">
              {isEditing ? 'Modify Product Details' : 'Add New Product'}
              <span className={`method-badge ${isEditing ? 'put' : 'post'}`}>
                {isEditing ? 'PUT' : 'POST'}
              </span>
            </h2>
            
            <form onSubmit={handleFormSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="name">Product Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={form.name}
                    onChange={handleInputChange}
                    placeholder="e.g. Wireless Mouse"
                    className="form-input"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label" htmlFor="price">Price (USD)</label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={form.price}
                    onChange={handleInputChange}
                    placeholder="e.g. 29.99"
                    step="0.01"
                    min="0.01"
                    className="form-input"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label" htmlFor="category">Category</label>
                  <input
                    type="text"
                    id="category"
                    name="category"
                    value={form.category}
                    onChange={handleInputChange}
                    placeholder="e.g. Electronics, Home, Apparel"
                    className="form-input"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label" htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    value={form.description}
                    onChange={handleInputChange}
                    placeholder="Describe the product specifications..."
                    className="form-textarea"
                    required
                  />
                </div>

                <div className="btn-row">
                  <button type="submit" className="btn btn-primary">
                    <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: '18px', height: '18px' }}>
                      {isEditing ? (
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                      )}
                    </svg>
                    {isEditing ? 'Save Changes' : 'Create Product'}
                  </button>
                  
                  {isEditing && (
                    <button type="button" onClick={resetForm} className="btn btn-secondary">
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>

          {/* VISUAL NETWORK activity MONITOR */}
          <div className="panel network-logs">
            <h2 className="panel-title">
              <span>Network Monitor</span>
              <button onClick={clearLogs} className="btn btn-secondary reload-btn" style={{ margin: 0, padding: '0.25rem 0.5rem' }}>
                Clear
              </button>
            </h2>
            <div className="logs-container">
              {logs.length === 0 ? (
                <div className="no-logs-text">
                  No network requests recorded. Interact with the dashboard to trigger API calls.
                </div>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className={`log-entry ${log.method.toLowerCase()}`}>
                    <div className="log-header">
                      <span className="log-method-path">
                        <span className={`method-badge ${log.method.toLowerCase()}`} style={{ marginRight: '0.5rem', fontSize: '0.65rem', padding: '0.1rem 0.3rem' }}>
                          {log.method}
                        </span>
                        {log.path}
                      </span>
                      <span className={`log-status ${log.status.includes('20') ? 'status-success' : 'status-error'}`}>
                        {log.status}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      <span>Latency: {log.latency}ms</span>
                      <span>{log.timestamp}</span>
                    </div>
                    {log.body && (
                      <pre className="log-body">{log.body}</pre>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
          
        </aside>

        {/* MAIN BODY: PRODUCT GRID DISPLAY */}
        <section className="products-section" aria-labelledby="products-heading">
          <header className="section-header">
            <h2 id="products-heading" className="section-title">
              Available Products ({products.length})
            </h2>
            <button 
              onClick={fetchProducts} 
              disabled={loading} 
              className="btn btn-secondary reload-btn"
              aria-label="Refresh product list"
            >
              <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: '16px', height: '16px', animation: loading ? 'spin 1s linear infinite' : 'none' }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89H18" />
              </svg>
              {loading ? 'Refreshing...' : 'GET /products'}
            </button>
          </header>

          {loading && products.length === 0 ? (
            <div className="empty-state">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} style={{ animation: 'pulse 2s infinite' }}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
              <p>Fetching catalog from FastAPI...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m6 4.125l2.25 2.25m0 0l2.25-2.25M12 13.875V7.5M3.75 3h16.5M4.5 9h15" />
              </svg>
              <p>Your product catalog is empty.</p>
              <p style={{ fontSize: '0.85rem' }}>Create a product using the POST form on the left side to get started!</p>
            </div>
          ) : (
            <div className="products-grid">
              {products.map((product) => (
                <article key={product.id} className="product-card">
                  
                  <div className="product-card-header">
                    <span className="product-id">ID: {product.id}</span>
                    <span className="product-category">{product.category}</span>
                  </div>
                  
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-description">{product.description}</p>
                  
                  <div className="product-footer">
                    <div className="product-price">{product.price.toFixed(2)}</div>
                    <div className="product-actions">
                      <button 
                        onClick={() => handleEditClick(product)}
                        className="btn-icon edit-btn" 
                        title="Edit Product"
                        aria-label={`Edit ${product.name}`}
                      >
                        <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: '16px', height: '16px' }}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button 
                        onClick={() => deleteProduct(product.id)}
                        className="btn-icon delete-btn" 
                        title="Delete Product"
                        aria-label={`Delete ${product.name}`}
                      >
                        <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: '16px', height: '16px' }}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  
                </article>
              ))}
            </div>
          )}
        </section>

      </main>
      
      {/* KEYFRAME ANIMATIONS FOR THE SPINNER / PULSE */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: .5; transform: scale(0.95); }
        }
      `}</style>
    </div>
  );
}
