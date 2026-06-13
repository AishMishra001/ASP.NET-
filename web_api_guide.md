# Comprehensive Guide to ASP.NET Core Web API in .NET

This guide walks you through the end-to-end flow of the ASP.NET Core Web API created in this project. It is structured to help you understand the core concepts: **Dependency Injection (DI) Lifetimes**, **the Middleware Pipeline**, **Routing & Controllers**, and **Action Return Types**.

---

## 📂 Project Structure Overview

Here is how the project is organized to demonstrate these concepts:

- **[MyFirstApp.csproj](file:///Users/aishmishra/Desktop/MyFirstApp/MyFirstApp.csproj)**: Project configuration utilizing `<Project Sdk="Microsoft.NET.Sdk.Web">` to include the ASP.NET Core framework.
- **[Program.cs](file:///Users/aishmishra/Desktop/MyFirstApp/Program.cs)**: The application entry point. It configures the DI container (services), builds the middleware pipeline, and maps controller endpoints.
- **[Services/LifetimeServices.cs](file:///Users/aishmishra/Desktop/MyFirstApp/Services/LifetimeServices.cs)**: Defines the interfaces and implementations for Transient, Scoped, and Singleton DI lifetimes.
- **[Middleware/RequestLoggingMiddleware.cs](file:///Users/aishmishra/Desktop/MyFirstApp/Middleware/RequestLoggingMiddleware.cs)**: A custom middleware that logs requests, injects services to demonstrate lifetimes, and appends custom response headers.
- **[Controllers/DemoController.cs](file:///Users/aishmishra/Desktop/MyFirstApp/Controllers/DemoController.cs)**: The Web API controller demonstrating HTTP verbs (GET, POST, DELETE), routing, model binding, and action return types.
- **[Models/Product.cs](file:///Users/aishmishra/Desktop/MyFirstApp/Models/Product.cs)**: A simple data transfer object (DTO) class representing a Product.
- **[frontend/](file:///Users/aishmishra/Desktop/MyFirstApp/frontend)**: A React TypeScript project bootstrapped with Vite, containing the modular React UI components.
- **[wwwroot/](file:///Users/aishmishra/Desktop/MyFirstApp/wwwroot)**: The compiled output folder where Vite places the production React bundle (JS, CSS, HTML) to be served by ASP.NET Core.

---

## 🧠 Key ASP.NET Core Concepts

### 1. Dependency Injection (DI) Lifetimes

Dependency Injection is built into ASP.NET Core. In `Program.cs`, we register services with the DI container using three lifetimes:

| Lifetime | Registration Method | How it Works | Demonstration in this Project |
| :--- | :--- | :--- | :--- |
| **Transient** | `builder.Services.AddTransient<T, U>()` | A new instance is created **every single time** it is requested. | The middleware and the controller get different GUIDs during the same HTTP request. |
| **Scoped** | `builder.Services.AddScoped<T, U>()` | A new instance is created **once per HTTP request** (connection) and shared. | The middleware and controller share the exact same GUID for a single request, but it changes on the next request. |
| **Singleton** | `builder.Services.AddSingleton<T, U>()` | A single instance is created **once** and shared globally throughout the application's life. | The GUID never changes, regardless of the request or user. |

---

### 2. The Middleware Pipeline

Middleware is software assembled into an application pipeline to handle requests and responses. Each component:
1. Receives an HTTP request.
2. Performs logic.
3. Passes the request to the next component in the pipeline by invoking `next()`.
4. Executes logic after the next component finishes (on the response path).

#### The Middleware Pipeline Flow:
```
Incoming Request
       │
       ▼
┌─────────────────────────────┐
│  Developer Exception Page   │
└──────────────┬──────────────┘
               │ (next)
               ▼
┌─────────────────────────────┐  ◄─── Injects DI Services per request
│  RequestLoggingMiddleware   │       Adds "X-Custom-Middleware" response header
└──────────────┬──────────────┘       Logs duration
               │ (next)
               ▼
┌─────────────────────────────┐
│     HttpsRedirection        │
└──────────────┬──────────────┘
               │ (next)
               ▼
┌─────────────────────────────┐
│  DefaultFiles / StaticFiles  │  ◄─── Short-circuits here if requesting '/' or 'index.html'
└──────────────┬──────────────┘
               │ (next)
               ▼
┌─────────────────────────────┐
│          Routing            │  ◄─── Matches URL to Endpoint (DemoController)
└──────────────┬──────────────┘
               │ (next)
               ▼
┌─────────────────────────────┐
│        Authorization        │
└──────────────┬──────────────┘
               │ (next)
               ▼
┌─────────────────────────────┐
│       MapControllers        │  ◄─── Executes Controller Action & generates response
└─────────────────────────────┘
```

---

### 3. Routing & Controllers

ASP.NET Core matches incoming HTTP URLs to Controller Actions using **Attribute Routing**:
- `[ApiController]` enables automatic 400 Bad Request responses on model validation errors, source inference for parameter binding, and other API conveniences.
- `[Route("api/[controller]")]` sets the base route of the controller, where `[controller]` is dynamically replaced by the class prefix (`Demo` for `DemoController`).

#### HTTP Verbs, Routing and Model Binding:
- **`[HttpGet]`**: Handles GET requests (retrieves data).
- **`[HttpGet("{id:int}")]`**: Defines a route parameter with a constraint `:int` to ensure the route only matches integers. It maps to the action parameter via model binding.
- **`[HttpPost]`**: Handles POST requests (creates data).
- **Model Binding Attributes**:
  - `[FromRoute]`: Binds values from the URL path.
  - `[FromQuery]`: Binds values from the URL query string (e.g. `/api/demo/search?name=Laptop`).
  - `[FromBody]`: Binds JSON values from the HTTP Request Body to a C# object (e.g. `Product`).

---

### 4. Action Return Types

A controller action can return different types:

1. **Specific Type (`T` or `IEnumerable<T>`)**:
   - *Example*: `public IEnumerable<Product> GetProducts()`
   - *Pros*: Simple, provides automatic serialization and type safety.
   - *Cons*: Cannot return customized HTTP responses like `404 Not Found` or `400 BadRequest`.
2. **`IActionResult`**:
   - *Example*: `public IActionResult CreateProduct(...)`
   - *Pros*: Maximum flexibility. You can return standard HTTP helpers: `Ok()`, `NotFound()`, `BadRequest()`, `CreatedAtAction()`, `NoContent()`.
   - *Cons*: Doesn't tell API documentation tools (like Swagger) what object type is returned on success unless explicit attributes are used.
3. **`ActionResult<T>`**:
   - *Example*: `public ActionResult<Product> GetProductById(...)`
   - *Pros*: The best of both worlds. Allows returning HTTP helpers (`NotFound()`, `Ok(product)`) while explicitly defining the success payload type (`Product`) for documentation.

---

## 🚀 How to Run the Web API

1. Open a terminal in the project directory (`/Users/aishmishra/Desktop/MyFirstApp`).
2. Run the command:
   ```bash
   dotnet run
   ```
3. Look at the output. You should see it spinning up the server and printing log messages:
   ```text
   info: Microsoft.Hosting.Lifetime[14]
         Now listening on: http://localhost:5000
   info: Microsoft.Hosting.Lifetime[14]
         Now listening on: https://localhost:5001
   ```

---

## 🧪 How to Test the Web API

### Option A: The Interactive UI Dashboard (Recommended)
Once the application is running:
1. Open your web browser and navigate to: **[http://localhost:5000](http://localhost:5000)** (or the HTTPS URL: `https://localhost:5001`).
2. You will be greeted by a premium dark-mode dashboard showing:
   - **Dependency Injection Lifetimes** interactive card.
   - **Product API Operations** form.
   - **Products Database** live table.
   - **Web API HTTP Console Inspector** displaying headers and body content in real-time.
3. Click the buttons to create, fetch, delete products, or inspect GUID changes!

### Option B: Testing via Terminal (cURL)
Open a new terminal window while the app is running and execute any of these commands:

#### 1. Fetch DI Lifetime GUIDs:
```bash
curl -i http://localhost:5000/api/demo/lifetimes
```
*Observe the headers in the terminal, specifically `X-Custom-Middleware: Processed-By-Demo-Middleware`.*

#### 2. Get All Products:
```bash
curl -i http://localhost:5000/api/demo
```

#### 3. Get Product by ID (Success):
```bash
curl -i http://localhost:5000/api/demo/1
```

#### 4. Get Product by ID (404 Not Found):
```bash
curl -i http://localhost:5000/api/demo/999
```

#### 5. Add a New Product (POST - Valid Request):
```bash
curl -i -X POST http://localhost:5000/api/demo \
  -H "Content-Type: application/json" \
  -d '{"name": "Gaming Mouse", "price": 49.99, "stock": 15}'
```
*Observe that it returns an HTTP `201 Created` status code and includes a `Location` header pointing to the new product's route.*

#### 6. Add a New Product (POST - Bad Request validation):
```bash
curl -i -X POST http://localhost:5000/api/demo \
  -H "Content-Type: application/json" \
  -d '{"name": "", "price": -5.00, "stock": 10}'
```
*Observe that it returns HTTP `400 Bad Request` with custom error messages defined in the controller.*

#### 7. Delete a Product:
```bash
curl -i -X DELETE http://localhost:5000/api/demo/2
```
*Observe that it returns HTTP `204 No Content` indicating successful deletion.*

---

## 📈 Learning Exercise: Comparing DI GUIDs

To fully grasp DI Lifetimes:
1. Make a request via the Browser dashboard by clicking **"Fetch Lifetimes (Hit API)"**.
2. Note the GUIDs shown in the UI.
3. Switch back to your `dotnet run` terminal. Look at the printed logs from the `RequestLoggingMiddleware`.
4. Observe the following:
   - **Singleton GUID**: Will be identical in the terminal log and the UI, and never change on subsequent requests.
   - **Scoped GUID**: Will be identical in the terminal log and the UI *for the same request*, but changes when you click the button again.
   - **Transient GUID**: Will be **different** between the terminal log and the UI *even on the very same request*, because a new instance is resolved separately when injected into the middleware vs when injected into the controller!
