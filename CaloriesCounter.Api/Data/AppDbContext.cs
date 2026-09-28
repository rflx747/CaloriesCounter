using Microsoft.EntityFrameworkCore;
using CaloriesCounter.Api.Models;

namespace CaloriesCounter.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<MealLog> MealLogs => Set<MealLog>();
    public DbSet<WaterLog> WaterLogs { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.SeedProducts();
    }
}

