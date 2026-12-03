using Microsoft.EntityFrameworkCore;
using CaloriesCounter.Api.Data;
using CaloriesCounter.Api.Models;
using CaloriesCounter.Api.DTOs;
using CaloriesCounter.Api.Services;

namespace CaloriesCounter.Api.Endpoints;

public static class ProductEndpoints
{
    public static void MapProductEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/products");

        group.MapGet("/", async (System.Security.Claims.ClaimsPrincipal user, AppDbContext db) =>
        {
            var userIdString = user.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            int.TryParse(userIdString, out var currentUserId);

            return await db.Products
                .Where(p => p.UserId == null || p.UserId == currentUserId)
                .ToListAsync();
        }).RequireAuthorization();

        group.MapPost("/", async (CreateProductDto dto, System.Security.Claims.ClaimsPrincipal user, AppDbContext db) =>
        {
            var userIdString = user.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdString, out var userId))
            {
                return Results.Unauthorized();
            }

            var product = new Product
            {
                Name = dto.Name,
                Calories = dto.Calories,
                Protein = dto.Protein,
                Fat = dto.Fat,
                Carbs = dto.Carbs,
                UserId = userId
            };

            db.Products.Add(product);
            await db.SaveChangesAsync();

            return Results.Ok(product);
        }).RequireAuthorization();

    group.MapGet("/search", async (string query, bool? externalOnly, System.Security.Claims.ClaimsPrincipal user, IHttpClientFactory clientFactory, AppDbContext db, ICacheService cache) =>
            {
                if (externalOnly != true)
                {
                    var userIdString = user.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                    int.TryParse(userIdString, out var currentUserId);

                    var localProducts = await db.Products
                        .Where(p => (p.UserId == null || p.UserId == currentUserId) && p.Name.ToLower().Contains(query.ToLower()))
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
                }

                if (string.IsNullOrWhiteSpace(query))
                    return Results.Ok(Array.Empty<ProductSearchDto>());

                var normalizedQuery = query.Trim().ToLowerInvariant();
                var cacheKey = $"usda:search:{normalizedQuery}";

                var cachedProducts = await cache.GetAsync<List<ProductSearchDto>>(cacheKey);
                if (cachedProducts is not null)
                {
                    return Results.Ok(cachedProducts);
                }

            var client = clientFactory.CreateClient();
            
            client.DefaultRequestHeaders.Add("User-Agent", "CaloriesCounterApp/1.0");
            
            var apiKey = "gevp2dIiHTrEtHh6jkR6ECOOxqLe1iaC0CmNzRlP"; 
            var encodedQuery = Uri.EscapeDataString(query);
            var firstWord = query.Split(' ', StringSplitOptions.RemoveEmptyEntries)[0];

            var url = $"https://api.nal.usda.gov/fdc/v1/foods/search?query={encodedQuery}&pageSize=20&api_key={apiKey}";
            try {
            var response = await client.GetFromJsonAsync<UsdaResponse>(url);

            if (response?.Foods == null || !response.Foods.Any())
            {
                return Results.NotFound(new { message = "Products not found." });
            }

            var result = response.Foods
                .Where(f => !string.IsNullOrWhiteSpace(f.Description))
                .OrderByDescending(f => f.Description!.Equals(firstWord, StringComparison.OrdinalIgnoreCase))
                .ThenByDescending(f => f.Description!.StartsWith(firstWord, StringComparison.OrdinalIgnoreCase))
                .ThenBy(f => f.Description!.Length)
                .Select(f => new ProductSearchDto
                {
                    Name = System.Globalization.CultureInfo.CurrentCulture.TextInfo.ToTitleCase(f.Description!.ToLower()),
                    Calories = Math.Round(f.Nutrients.FirstOrDefault(n => n.Name != null && n.Name.Contains("Energy") && n.UnitName == "KCAL")?.Value ?? 0, 1),
                    Protein = Math.Round(f.Nutrients.FirstOrDefault(n => n.Name != null && n.Name.Contains("Protein"))?.Value ?? 0, 1),
                    Fat = Math.Round(f.Nutrients.FirstOrDefault(n => n.Name != null && n.Name.Contains("lipid"))?.Value ?? 0, 1),
                    Carbs = Math.Round(f.Nutrients.FirstOrDefault(n => n.Name != null && n.Name.Contains("Carbohydrate"))?.Value ?? 0, 1)
                })
                .Take(10)
                .ToList();

            await cache.SetAsync(cacheKey, result, TimeSpan.FromHours(24));

            return Results.Ok(result);
        }
        catch (HttpRequestException)
        {
            return Results.Problem(
                detail: "The external product database is temporarily unavailable.", 
                statusCode: 503);
        }
    }).RequireAuthorization();

    group.MapPut("/{id}", async (int id, CreateProductDto dto, System.Security.Claims.ClaimsPrincipal user, AppDbContext db) =>
        {
            var userIdString = user.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdString, out var currentUserId))
            {
                return Results.Unauthorized();
            }

            var product = await db.Products.FindAsync(id);
            if (product == null)
            {
                return Results.NotFound(new { message = "Product not found." });
            }

            if (product.UserId == null || product.UserId != currentUserId)
            {
                return Results.Forbid();
            }

            var trimmedName = dto.Name?.Trim() ?? string.Empty;
            if (trimmedName.Length < 2 || trimmedName.Length > 100)
            {
                return Results.BadRequest(new { message = "Product name must be between 2 and 100 characters." });
            }

            if (dto.Calories < 0 || dto.Calories > 1000 ||
                dto.Protein < 0 || dto.Protein > 100 ||
                dto.Fat < 0 || dto.Fat > 100 ||
                dto.Carbs < 0 || dto.Carbs > 100 ||
                dto.Protein + dto.Fat + dto.Carbs > 105)
            {
                return Results.BadRequest(new { message = "Invalid nutrition values per 100g." });
            }

            product.Name = trimmedName;
            product.Calories = dto.Calories;
            product.Protein = dto.Protein;
            product.Fat = dto.Fat;
            product.Carbs = dto.Carbs;

            await db.SaveChangesAsync();
            return Results.Ok(product);
        }).RequireAuthorization();

        group.MapDelete("/{id}", async (int id, System.Security.Claims.ClaimsPrincipal user, AppDbContext db) =>
        {
            var userIdString = user.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdString, out var currentUserId))
            {
                return Results.Unauthorized();
            }

            var product = await db.Products.FindAsync(id);
            if (product == null)
            {
                return Results.NotFound(new { message = "Product not found." });
            }

            if (product.UserId == null || product.UserId != currentUserId)
            {
                return Results.Forbid();
            }

            var isUsedInMeals = await db.MealLogs.AnyAsync(m => m.ProductId == id);
            if (isUsedInMeals)
            {
                return Results.Conflict(new
                {
                    message = "This product is used in your meal diary. Delete those entries first or edit the product instead."
                });
            }

            db.Products.Remove(product);
            await db.SaveChangesAsync();
            return Results.NoContent();
        }).RequireAuthorization();

    }
}