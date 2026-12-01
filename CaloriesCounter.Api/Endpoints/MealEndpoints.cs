using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using CaloriesCounter.Api.Data;
using CaloriesCounter.Api.DTOs;
using CaloriesCounter.Api.Models;
using FluentValidation;

namespace CaloriesCounter.Api.Endpoints;

public static class MealEndpoints
{
    public static void MapMealEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/meals").RequireAuthorization();

        group.MapPost("/", async (
        MealLogCreateDto dto, 
        IValidator<MealLogCreateDto> validator, 
        ClaimsPrincipal principal, 
        AppDbContext db) =>
        {
        var validationResult = await validator.ValidateAsync(dto);
        if (!validationResult.IsValid)
        {
            return Results.ValidationProblem(validationResult.ToDictionary());
        }

        var userIdStr = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(userIdStr, out int userId)) return Results.Unauthorized();

        var product = await db.Products.FirstOrDefaultAsync(p => 
        p.Id == dto.ProductId && (p.UserId == null || p.UserId == userId));
        if (product == null) return Results.NotFound("Product not found");

        var meal = new MealLog
        {
            UserId = userId,
            ProductId = dto.ProductId,
            Grams = dto.Grams,
            MealType = dto.MealType,
            ConsumedAt = dto.ConsumedAt.HasValue
        ? DateTime.SpecifyKind(dto.ConsumedAt.Value, DateTimeKind.Utc)
        : DateTime.UtcNow
        };

        db.MealLogs.Add(meal);
        await db.SaveChangesAsync();

       return Results.Ok(new 
            {
                id = meal.Id,
                userId = meal.UserId,
                productId = meal.ProductId,
                product = product, 
                grams = meal.Grams,
                mealType = meal.MealType,
                date = meal.ConsumedAt.ToString("yyyy-MM-dd"),
                time = meal.ConsumedAt.ToString("HH:mm:ss")
            });
    });

        group.MapGet("/", async (DateOnly? date, ClaimsPrincipal principal, AppDbContext db) =>
        {
            var userIdStr = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdStr, out int userId)) return Results.Unauthorized();

            var user = await db.Users.FindAsync(userId);
            if (user == null) return Results.NotFound();

            var day = date ?? DateOnly.FromDateTime(DateTime.UtcNow);
            var targetDate = day.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);
            var nextDay = targetDate.AddDays(1);

            var logs = await db.MealLogs
                .Include(m => m.Product)
                .Where(m => m.UserId == userId && m.ConsumedAt >= targetDate && m.ConsumedAt < nextDay)
                .ToListAsync();

            var totalCalories = logs.Sum(m => m.Product!.Calories * m.Grams / 100.0);
            var totalProtein = logs.Sum(m => m.Product!.Protein * m.Grams / 100.0);
            var totalFat = logs.Sum(m => m.Product!.Fat * m.Grams / 100.0);
            var totalCarbs = logs.Sum(m => m.Product!.Carbs * m.Grams / 100.0);

            return Results.Ok(new
            {
                Date = targetDate.ToString("yyyy-MM-dd"),
                Consumed = new 
                { 
                    Calories = Math.Round(totalCalories), 
                    Protein = Math.Round(totalProtein, 1), 
                    Fat = Math.Round(totalFat, 1), 
                    Carbs = Math.Round(totalCarbs, 1) 
                },
                Remaining = new
                {
                    Calories = Math.Round(user.DailyCaloriesGoal - totalCalories),
                    Protein = Math.Round(user.DailyProteinGoal - totalProtein, 1),
                    Fat = Math.Round(user.DailyFatGoal - totalFat, 1),
                    Carbs = Math.Round(user.DailyCarbsGoal - totalCarbs, 1)
                },
                Meals = logs.Select(m => new
                {
                    m.Id,
                    m.ProductId,
                    ProductName = m.Product!.Name,
                    m.Grams,
                    Calories = Math.Round(m.Product.Calories * (m.Grams / 100.0)),
                    Protein = Math.Round(m.Product.Protein * (m.Grams / 100.0)),
                    Fat = Math.Round(m.Product.Fat * (m.Grams / 100.0)),
                    Carbs = Math.Round(m.Product.Carbs * (m.Grams / 100.0)),
                    MealType = m.MealType.ToString(),
                    Time = m.ConsumedAt.ToString("HH:mm:ss")
                })
            });
        });

        group.MapDelete("/{id}", async (int id, ClaimsPrincipal principal, AppDbContext db) =>
        {
            var userIdStr = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdStr, out int userId)) return Results.Unauthorized();

            var mealLog = await db.MealLogs.FindAsync(id);
            if (mealLog == null) return Results.NotFound();
            
            if (mealLog.UserId != userId) return Results.Forbid();

            db.MealLogs.Remove(mealLog);
            await db.SaveChangesAsync();

            return Results.Ok();
        });

    group.MapPost("/copy", async (CopyMealsDto dto, AppDbContext db, ClaimsPrincipal user) =>
    {
        var userId = int.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var fromStart = dto.FromDate.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);
        var fromEnd = fromStart.AddDays(1);

        var query = db.MealLogs
            .Where(m => m.UserId == userId && m.ConsumedAt >= fromStart && m.ConsumedAt < fromEnd);

        if (dto.MealType.HasValue)
        {
            query = query.Where(m => m.MealType == dto.MealType.Value);
        }

        var mealsToCopy = await query.ToListAsync();

        if (!mealsToCopy.Any())
        {
            return Results.BadRequest(new { message = "No meal logs found for the selected criteria." });
        }

        var newMeals = mealsToCopy.Select(m => new MealLog
        {
            UserId = userId,
            ProductId = m.ProductId,
            Grams = m.Grams,
            MealType = m.MealType,
            ConsumedAt = dto.ToDate.ToDateTime(TimeOnly.FromDateTime(m.ConsumedAt), DateTimeKind.Utc)
        }).ToList();

        db.MealLogs.AddRange(newMeals);
        await db.SaveChangesAsync();

        return Results.Ok(new
        {
            message = $"Successfully copied {newMeals.Count} meal logs.",
            copiedMeals = newMeals.Select(m => new 
            {
                id = m.Id,
                userId = m.UserId,
                productId = m.ProductId,
                product = m.Product,
                grams = m.Grams,
                mealType = m.MealType,
                date = m.ConsumedAt.ToString("yyyy-MM-dd"),
                time = m.ConsumedAt.ToString("HH:mm:ss")
            })
        });
    }).RequireAuthorization();

        group.MapPut("/{id}", async (int id, MealLogCreateDto dto, IValidator<MealLogCreateDto> validator, AppDbContext db, ClaimsPrincipal user) => 
        {
            var validationResult = await validator.ValidateAsync(dto);
            if (!validationResult.IsValid)
                return Results.ValidationProblem(validationResult.ToDictionary());

            var userId = int.Parse(user.FindFirst(ClaimTypes.NameIdentifier)!.Value);
            var meal = await db.MealLogs.FindAsync(id);
            
            if (meal == null || meal.UserId != userId) 
                return Results.NotFound("Record not found.");

            meal.Grams = dto.Grams;
            meal.MealType = dto.MealType;
            
            if (meal.ProductId != dto.ProductId)
            {
                var productExists = await db.Products.AnyAsync(p => p.Id == dto.ProductId && (p.UserId == null || p.UserId == userId));
                if (!productExists) return Results.NotFound("Product not found.");
                meal.ProductId = dto.ProductId;
            }
            await db.SaveChangesAsync();
           return Results.Ok(new 
            {
                id = meal.Id,
                userId = meal.UserId,
                productId = meal.ProductId,
                product = meal.Product,
                grams = meal.Grams,
                mealType = meal.MealType,
                date = meal.ConsumedAt.ToString("yyyy-MM-dd"),
                time = meal.ConsumedAt.ToString("HH:mm:ss")
            });
        });
    }
}