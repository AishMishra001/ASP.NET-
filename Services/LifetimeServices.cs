using System;

namespace MyFirstApp.Services
{
    // Define interfaces for each Dependency Injection lifetime
    
    public interface ILifetimeService
    {
        Guid Id { get; }
    }

    // Transient: A new instance is created every time it's requested
    public interface ITransientService : ILifetimeService { }

    // Scoped: A new instance is created once per HTTP request
    public interface IScopedService : ILifetimeService { }

    // Singleton: A single instance is created once and used for the lifetime of the application
    public interface ISingletonService : ILifetimeService { }

    // Implementations of the services
    public class LifetimeService : ITransientService, IScopedService, ISingletonService
    {
        public Guid Id { get; } = Guid.NewGuid();
    }
}
