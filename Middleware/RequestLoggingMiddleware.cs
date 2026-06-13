using System.Diagnostics;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using System.Threading.Tasks;
using MyFirstApp.Services;

namespace MyFirstApp.Middleware
{
    public class RequestLoggingMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<RequestLoggingMiddleware> _logger;

        // The next middleware in the pipeline is injected via the constructor
        public RequestLoggingMiddleware(RequestDelegate next, ILogger<RequestLoggingMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        // InvokeAsync is called on every HTTP request.
        // We can inject Scoped/Transient services here directly as method parameters because the middleware instance itself is a singleton.
        public async Task InvokeAsync(HttpContext context, 
            ITransientService transientService, 
            IScopedService scopedService, 
            ISingletonService singletonService)
        {
            var stopwatch = Stopwatch.StartNew();
            var path = context.Request.Path;
            var method = context.Request.Method;

            _logger.LogInformation($"[Middleware - Before] Request starting: {method} {path}");
            _logger.LogInformation($"[Middleware - DI Demo] " +
                                  $"Transient: {transientService.Id.ToString().Substring(0, 8)}... | " +
                                  $"Scoped: {scopedService.Id.ToString().Substring(0, 8)}... | " +
                                  $"Singleton: {singletonService.Id.ToString().Substring(0, 8)}...");

            // Add a custom response header to demonstrate modifying the response
            context.Response.Headers.Append("X-Custom-Middleware", "Processed-By-Demo-Middleware");

            // Pass the request to the next middleware in the pipeline
            await _next(context);

            stopwatch.Stop();
            _logger.LogInformation($"[Middleware - After] Request finished: {method} {path} responded with {context.Response.StatusCode} in {stopwatch.ElapsedMilliseconds}ms");
        }
    }
}
