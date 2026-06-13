using System.Collections.Generic;
using System.Linq;
using Microsoft.AspNetCore.Mvc;
using MyFirstApp.Models;
using MyFirstApp.Services;

namespace MyFirstApp.Controllers
{
    // The [ApiController] attribute enables API-specific behaviors (e.g. automatic 400 validation, source inference for parameters)
    [ApiController]
    // Attribute routing: defines the base URL path. [controller] is replaced by 'Demo' (the controller name minus "Controller")
    [Route("api/[controller]")]
    public class DemoController : ControllerBase
    {
        // Static in-memory database representation for demonstration
        private static readonly List<Product> _products = new()
        {
            new Product { Id = 1, Name = "Laptop", Price = 999.99m, Stock = 10 },
            new Product { Id = 2, Name = "Smartphone", Price = 499.99m, Stock = 25 },
            new Product { Id = 3, Name = "Headphones", Price = 79.99m, Stock = 50 }
        };

        // Dependency Injection: Injecting services via Constructor
        private readonly ITransientService _transientService;
        private readonly IScopedService _scopedService;
        private readonly ISingletonService _singletonService;

        public DemoController(
            ITransientService transientService,
            IScopedService scopedService,
            ISingletonService singletonService)
        {
            _transientService = transientService;
            _scopedService = scopedService;
            _singletonService = singletonService;
        }

        #region 1. Dependency Injection Lifetimes Demo
        // GET: api/demo/lifetimes
        [HttpGet("lifetimes")]
        public IActionResult GetLifetimes()
        {
            // Compare these IDs with the console output logged by RequestLoggingMiddleware
            var lifetimeComparison = new
            {
                Description = "Compare these IDs with the console logs of RequestLoggingMiddleware to see when instances are recreated vs shared.",
                ControllerInstances = new
                {
                    Transient = _transientService.Id,
                    Scoped = _scopedService.Id,
                    Singleton = _singletonService.Id
                }
            };
            return Ok(lifetimeComparison);
        }
        #endregion

        #region 2. Action Return Types & Http Verbs

        // A. Specific Type (e.g., IEnumerable<Product>)
        // - Simple, but does not allow returning status codes like 404 (NotFound) or 400 (BadRequest) directly.
        // GET: api/demo
        [HttpGet]
        public IEnumerable<Product> GetProducts()
        {
            return _products;
        }

        // B. ActionResult<T>
        // - Recommended for API actions returning a specific type.
        // - Allows returning standard helper types (like NotFound(), Ok(product)) while still specifying the return type for API documentation (Swagger).
        // GET: api/demo/5
        // {id:int} adds a route constraint, ensuring this route is only matched if "id" is an integer.
        [HttpGet("{id:int}")]
        public ActionResult<Product> GetProductById([FromRoute] int id)
        {
            var product = _products.FirstOrDefault(p => p.Id == id);
            if (product == null)
            {
                // Returns HTTP 404
                return NotFound(new { Message = $"Product with ID {id} was not found." });
            }

            // Returns HTTP 200 containing the Product object
            return Ok(product);
        }

        // C. IActionResult
        // - Highly flexible. Allows returning any HTTP status code helper (Ok, BadRequest, NotFound, CreatedAtAction, etc.).
        // - Used when multiple different types of results might be returned, or when no object payload is returned (e.g., Delete actions).
        // POST: api/demo
        [HttpPost]
        public IActionResult CreateProduct([FromBody] Product newProduct)
        {
            // Simple validation
            if (string.IsNullOrWhiteSpace(newProduct.Name))
            {
                return BadRequest(new { Error = "Product name cannot be empty." });
            }

            if (newProduct.Price <= 0)
            {
                return BadRequest(new { Error = "Price must be greater than zero." });
            }

            newProduct.Id = _products.Max(p => p.Id) + 1;
            _products.Add(newProduct);

            // Returns HTTP 201 (Created) with Location header pointing to GET api/demo/{id}
            return CreatedAtAction(nameof(GetProductById), new { id = newProduct.Id }, newProduct);
        }

        // GET: api/demo/search?name=Laptop
        // Demonstrates retrieving query parameters using [FromQuery]
        [HttpGet("search")]
        public IActionResult SearchProducts([FromQuery] string name)
        {
            if (string.IsNullOrWhiteSpace(name))
            {
                return BadRequest(new { Error = "Search query 'name' must be provided." });
            }

            var results = _products.Where(p => p.Name.Contains(name, System.StringComparison.OrdinalIgnoreCase)).ToList();
            return Ok(results);
        }

        // DELETE: api/demo/5
        [HttpDelete("{id:int}")]
        public IActionResult DeleteProduct(int id)
        {
            var product = _products.FirstOrDefault(p => p.Id == id);
            if (product == null)
            {
                return NotFound();
            }

            _products.Remove(product);
            // Returns HTTP 204 (No Content)
            return NoContent();
        }
        #endregion
    }
}
