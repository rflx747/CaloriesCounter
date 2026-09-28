using Microsoft.EntityFrameworkCore;
using CaloriesCounter.Api.Data;
using CaloriesCounter.Api.Models;
using CaloriesCounter.Api.DTOs;

namespace CaloriesCounter.Api.Endpoints;

public static class ProductEndpoints
{
    public static void MapProductEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/products");

        group.MapGet("/", async (AppDbContext db) => 
            await db.Products.ToListAsync());

        group.MapPost("/", async (CreateProductDto dto, AppDbContext db) =>
        {
            var product = new Product
            {
                Name = dto.Name,
                Calories = dto.Calories,
                Protein = dto.Protein,
                Fat = dto.Fat,
                Carbs = dto.Carbs
            };

            db.Products.Add(product);
            await db.SaveChangesAsync();

            return Results.Ok(product.Id);
        }).RequireAuthorization();

      group.MapGet("/search", async (string query, IHttpClientFactory clientFactory, AppDbContext db) =>
        {
            try 
            {
                var localProducts = await db.Products
                    .Where(p => p.Name.ToLower().Contains(query.ToLower()))
                    .Take(10)
                    .Select(p => new 
                    {
                        name = p.Name,
                        calories = p.Calories,
                        protein = p.Protein,
                        fat = p.Fat,
                        carbs = p.Carbs
                    })
                    .ToListAsync();

                if (localProducts.Any())
                {
                    return Results.Ok(localProducts);
                }

                var client = clientFactory.CreateClient();
                var apiKey = "z4WNNzL3QfKuvwd1mTpod3DTedsC63TcP3XPDPgu";
                var encodedQuery = Uri.EscapeDataString(query);
                            
            var firstWord = query.Split(' ', StringSplitOptions.RemoveEmptyEntries)[0];

            var url = $"https://api.nal.usda.gov/fdc/v1/foods/search?query={encodedQuery}&api_key={apiKey}&pageSize=50&dataType=Foundation,SR%20Legacy&requireAllWords=true";

            var response = await client.GetFromJsonAsync<UsdaResponse>(url);

            if (response?.Foods == null || !response.Foods.Any())
                return Results.NotFound(new { message = "Products not found." });

            var result = response.Foods
                .Where(f => !string.IsNullOrWhiteSpace(f.Description))
                .OrderByDescending(f => f.Description!.Contains(firstWord, StringComparison.OrdinalIgnoreCase))
                .ThenByDescending(f => f.Description!.StartsWith(firstWord, StringComparison.OrdinalIgnoreCase))
                .ThenBy(f => f.Description!.Length)
                .Select(f => new
                {
                    name = f.Description,
                    calories = Math.Round(f.Nutrients.FirstOrDefault(n => n.Name != null && n.Name.Contains("Energy") && n.UnitName == "KCAL")?.Value ?? 0, 1),
                    protein = Math.Round(f.Nutrients.FirstOrDefault(n => n.Name != null && n.Name.Contains("Protein"))?.Value ?? 0, 1),
                    fat = Math.Round(f.Nutrients.FirstOrDefault(n => n.Name != null && n.Name.Contains("lipid"))?.Value ?? 0, 1),
                    carbs = Math.Round(f.Nutrients.FirstOrDefault(n => n.Name != null && n.Name.Contains("Carbohydrate"))?.Value ?? 0, 1)
                })
                .Take(10); 

            return Results.Ok(result);
        }
        catch (HttpRequestException)
        {
            return Results.Problem(
                detail: "The external product database is temporarily unavailable.", 
                statusCode: 503);
        }
    }).RequireAuthorization();
    }
}