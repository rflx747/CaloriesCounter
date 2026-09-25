using Microsoft.EntityFrameworkCore;
using CaloriesCounter.Api.Data;
using CaloriesCounter.Api.Models;

namespace CaloriesCounter.Api.Endpoints;

public static class ProductEndpoints
{
    public static void MapProductEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/products");

        group.MapGet("/", async (AppDbContext db) => 
            await db.Products.ToListAsync());

        group.MapPost("/", async (Product product, AppDbContext db) =>
        {
            db.Products.Add(product);
            await db.SaveChangesAsync();
            return Results.Ok(product.Id);
        }).RequireAuthorization();

        group.MapPost("/seed", async (AppDbContext db) =>
        {
            if (await db.Products.AnyAsync()) return Results.Ok(new { message = "Database already has products." });

            var products = new List<Product>
            {
                new Product { Name = "Chicken Breast", Calories = 165, Protein = 31, Fat = 3.6, Carbs = 0 },
                new Product { Name = "Brown Rice", Calories = 111, Protein = 2.6, Fat = 0.9, Carbs = 23 }
            };

            db.Products.AddRange(products);
            await db.SaveChangesAsync();

            return Results.Ok(new { message = "Database seeded successfully." });
        }).RequireAuthorization();
    }
}