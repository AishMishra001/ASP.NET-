import { useState, useEffect } from 'react';
import './App.css';

interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
}

interface LifetimeInstances {
  transient: string;
  scoped: string;
  singleton: string;
}

interface LifetimeResponse {
  description: string;
  controllerInstances: LifetimeInstances;
}

interface ConsoleOutput {
  method: string;
  url: string;
  status: number;
  headers: Record<string, string>;
  body: any;
}

function App() {
  // Lifetime services state
  const [transientId, setTransientId] = useState<string>('Not Fetched Yet');
  const [scopedId, setScopedId] = useState<string>('Not Fetched Yet');
  const [singletonId, setSingletonId] = useState<string>('Not Fetched Yet');

  // Product operations state
  const [products, setProducts] = useState<Product[]>([]);
  const [productIdInput, setProductIdInput] = useState<string>('1');
  const [prodName, setProdName] = useState<string>('');
  const [prodPrice, setProdPrice] = useState<string>('');
  const [prodStock, setProdStock] = useState<string>('');

  // Inspector state
  const [inspectorOutput, setInspectorOutput] = useState<ConsoleOutput | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Helper to log HTTP responses to the console inspector
  const logResponse = (method: string, url: string, response: Response, body: any) => {
    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });

    setInspectorOutput({
      method,
      url,
      status: response.status,
      headers,
      body
    });
  };

  // 1. Fetch Dependency Injection lifetimes
  const fetchLifetimes = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/demo/lifetimes');
      const data: LifetimeResponse = await response.json();
      
      setTransientId(data.controllerInstances.transient);
      setScopedId(data.controllerInstances.scoped);
      setSingletonId(data.controllerInstances.singleton);

      logResponse('GET', '/api/demo/lifetimes', response, data);
    } catch (err: any) {
      console.error(err);
      setInspectorOutput({
        method: 'GET',
        url: '/api/demo/lifetimes',
        status: 500,
        headers: {},
        body: { error: err.message || 'Failed to fetch lifetimes.' }
      });
    } finally {
      setLoading(false);
    }
  };

  // 2. Fetch all products
  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/demo');
      const data: Product[] = await response.json();
      setProducts(data);
      logResponse('GET', '/api/demo', response, data);
    } catch (err: any) {
      console.error(err);
    }
  };

  // 3. Fetch product by ID
  const fetchProductById = async () => {
    if (!productIdInput.trim()) return;
    try {
      const response = await fetch(`/api/demo/${productIdInput}`);
      const data = await response.json();
      logResponse('GET', `/api/demo/${productIdInput}`, response, data);
    } catch (err: any) {
      // Typically returns 404
      setInspectorOutput({
        method: 'GET',
        url: `/api/demo/${productIdInput}`,
        status: 404,
        headers: {},
        body: { message: `Product with ID ${productIdInput} was not found.` }
      });
    }
  };

  // 4. Create Product (POST)
  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim()) {
      alert('Product name is required');
      return;
    }
    const price = parseFloat(prodPrice);
    const stock = parseInt(prodStock);

    const payload = {
      name: prodName,
      price: isNaN(price) ? 0 : price,
      stock: isNaN(stock) ? 0 : stock
    };

    try {
      const response = await fetch('/api/demo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      
      logResponse('POST', '/api/demo', response, data);

      if (response.ok) {
        // Clear input form
        setProdName('');
        setProdPrice('');
        setProdStock('');
        // Refresh product list
        fetchProducts();
      }
    } catch (err: any) {
      console.error(err);
    }
  };

  // 5. Delete Product (DELETE)
  const deleteProduct = async (id: number) => {
    try {
      const response = await fetch(`/api/demo/${id}`, {
        method: 'DELETE'
      });

      if (response.status === 204) {
        logResponse('DELETE', `/api/demo/${id}`, response, {
          success: true,
          message: 'No Content (Product deleted successfully)'
        });
      } else {
        const data = await response.json();
        logResponse('DELETE', `/api/demo/${id}`, response, data);
      }

      fetchProducts();
    } catch (err: any) {
      console.error(err);
    }
  };

  // Load products on component mount
  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <>
      <header>
        <div className="header-title">
          <h1>ASP.NET Core Web API + React Dashboard</h1>
          <p>Exploring Controllers, Middleware, Routing, Actions, and Dependency Injection Lifetimes with React</p>
        </div>
        <div>
          <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.2)', color: 'var(--success)' }}>
            API & React Active
          </span>
        </div>
      </header>

      <div className="container">
        {/* LEFT COLUMN: Operations & Dashboard controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* DI lifetimes card */}
          <div className="card">
            <h2>🧬 Dependency Injection Lifetimes</h2>
            <p className="section-desc">
              In ASP.NET Core, services can be registered with three different lifetimes. Click <b>"Fetch Lifetimes"</b> to hit `api/demo/lifetimes` and watch how the GUIDs change. Check your terminal output to compare them with the GUIDs logged inside the middleware!
            </p>

            <div className="lifetime-grid">
              <div className="lifetime-card transient">
                <div className="lifetime-title">
                  <span>Transient</span>
                  <span className="badge" style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--warning)' }}>
                    New Every Request
                  </span>
                </div>
                <div className="lifetime-val">{transientId}</div>
              </div>
              
              <div className="lifetime-card scoped">
                <div className="lifetime-title">
                  <span>Scoped</span>
                  <span className="badge" style={{ background: 'rgba(168,85,247,0.15)', color: 'var(--accent-secondary)' }}>
                    New per HTTP Request
                  </span>
                </div>
                <div className="lifetime-val">{scopedId}</div>
              </div>
              
              <div className="lifetime-card singleton">
                <div className="lifetime-title">
                  <span>Singleton</span>
                  <span className="badge" style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--success)' }}>
                    Shared Globally
                  </span>
                </div>
                <div className="lifetime-val">{singletonId}</div>
              </div>
            </div>

            <button className="btn" onClick={fetchLifetimes} disabled={loading}>
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H18.5M7 7l-4 4m0 0l4 4m-4-4h18"></path>
              </svg>
              {loading ? 'Fetching...' : 'Fetch Lifetimes (Hit API)'}
            </button>
          </div>

          {/* Product operations card */}
          <div className="card">
            <h2>🛍️ Product API Operations (Routing & Binding)</h2>
            <p className="section-desc">
              Test Controller actions with different HTTP Verbs (GET, POST, DELETE), routing parameters, and model binding.
            </p>

            {/* Search / Get Specific */}
            <div className="flex-row" style={{ marginBottom: '1.5rem' }}>
              <div className="form-group flex-grow" style={{ marginBottom: 0 }}>
                <label htmlFor="product-id-input">Get Product by ID (Route Parameter constraint :int)</label>
                <input 
                  type="number" 
                  id="product-id-input" 
                  placeholder="e.g. 1, 2, 3" 
                  value={productIdInput}
                  onChange={(e) => setProductIdInput(e.target.value)}
                />
              </div>
              <button className="btn btn-outline" onClick={fetchProductById}>GET Product</button>
            </div>

            {/* Create Product Form */}
            <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '1.5rem', marginTop: '1.5rem' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '1rem', fontWeight: 600 }}>
                Add New Product (POST - Request Body Binding)
              </h3>
              <form onSubmit={createProduct}>
                <div className="flex-row">
                  <div className="form-group flex-grow" style={{ marginBottom: 0 }}>
                    <label htmlFor="prod-name">Name</label>
                    <input 
                      type="text" 
                      id="prod-name" 
                      placeholder="Keyboard" 
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                    />
                  </div>
                  <div className="form-group" style={{ width: '100px', marginBottom: 0 }}>
                    <label htmlFor="prod-price">Price</label>
                    <input 
                      type="number" 
                      id="prod-price" 
                      placeholder="99.99" 
                      step="0.01"
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                    />
                  </div>
                  <div className="form-group" style={{ width: '80px', marginBottom: 0 }}>
                    <label htmlFor="prod-stock">Stock</label>
                    <input 
                      type="number" 
                      id="prod-stock" 
                      placeholder="20"
                      value={prodStock}
                      onChange={(e) => setProdStock(e.target.value)}
                    />
                  </div>
                </div>
                <button type="submit" className="btn" style={{ marginTop: '1rem', width: '100%' }}>
                  POST Create Product
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Products list & API response logging */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Products List */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2>Products Database</h2>
              <button className="btn btn-outline" onClick={fetchProducts} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                Refresh List
              </button>
            </div>
            <p className="section-desc">
              Products currently stored in-memory in the controller's static list.
            </p>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                        No products available. Click Refresh to load...
                      </td>
                    </tr>
                  ) : (
                    products.map((p) => (
                      <tr key={p.id}>
                        <td>{p.id}</td>
                        <td><b>{p.name}</b></td>
                        <td>${p.price.toFixed(2)}</td>
                        <td>{p.stock}</td>
                        <td>
                          <button 
                            className="btn btn-danger" 
                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }} 
                            onClick={() => deleteProduct(p.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* API Console Logs */}
          <div className="card" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            <h2>🖥️ Web API HTTP Console Inspector (React State)</h2>
            <p className="section-desc">
              View request/response details, status codes, and HTTP headers returned by ASP.NET Core. Note the header <code>X-Custom-Middleware</code> injected by our logging middleware!
            </p>

            <div className="response-area">
              <div className="response-header-badge">REACT CONSOLE</div>
              {inspectorOutput ? (
                <div>
                  <span style={{ color: '#a855f7' }}>&gt; {inspectorOutput.method} {inspectorOutput.url}</span>
                  <br />
                  <span style={{ color: inspectorOutput.status >= 200 && inspectorOutput.status < 300 ? '#10b981' : '#ef4444' }}>
                    HTTP Status: {inspectorOutput.status}
                  </span>
                  <br /><br />
                  <span style={{ color: '#e5e7eb', fontWeight: 'bold' }}>[Response Headers]</span>
                  <div style={{ color: '#9ca3af', margin: '0.5rem 0' }}>
                    {Object.entries(inspectorOutput.headers).map(([key, value]) => (
                      <div key={key}>{key}: {value}</div>
                    ))}
                  </div>
                  <span style={{ color: '#e5e7eb', fontWeight: 'bold' }}>[Response Body]</span>
                  <pre style={{ color: '#38bdf8', marginTop: '0.5rem' }}>
                    {JSON.stringify(inspectorOutput.body, null, 2)}
                  </pre>
                </div>
              ) : (
                <span style={{ color: 'var(--text-secondary)' }}>
                  // API interaction outputs will display here...
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;
