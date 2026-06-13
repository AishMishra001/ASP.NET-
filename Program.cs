using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using MyFirstApp.Middleware;
using MyFirstApp.Services;

var builder = WebApplication.CreateBuilder(args);

// ==========================================
// 1. DEPENDENCY INJECTION SERVICE REGISTRATION
// ==========================================
// Controllers registration
builder.Services.AddControllers();

// Register our demonstration services with their respective lifetimes:
// - Transient: A new instance is created every time it is requested.
builder.Services.AddTransient<ITransientService, LifetimeService>();

// - Scoped: A new instance is created once per HTTP request.
builder.Services.AddScoped<IScopedService, LifetimeService>();

// - Singleton: A single instance is created once and shared globally.
builder.Services.AddSingleton<ISingletonService, LifetimeService>();


var app = builder.Build();

// ==========================================
// 2. MIDDLEWARE PIPELINE CONFIGURATION
// ==========================================

// Developer Exception Page in Development mode
if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage();
}

// Custom Middleware: Logs request execution and demonstrates DI usage inside the pipeline.
// Note: Registered early in the pipeline so it can measure request/response times of everything after it.
app.UseMiddleware<RequestLoggingMiddleware>();

// Redirect HTTP to HTTPS
app.UseHttpsRedirection();

// Enable serving default files (e.g. index.html) and static files from the wwwroot folder
app.UseDefaultFiles();
app.UseStaticFiles();

// Routing Middleware: Matches the incoming request URL to an endpoint (like a controller action)
app.UseRouting();

// Authorization Middleware (required if we want authorization later, default template includes it)
app.UseAuthorization();

// Map Controllers (Maps matching routes like api/[controller] to Controller classes)
app.MapControllers();

// Start the application
app.Run();
