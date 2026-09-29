using System.Security.Claims;
using CaloriesCounter.Api.Data;
using CaloriesCounter.Api.DTOs;
using Microsoft.EntityFrameworkCore;

namespace CaloriesCounter.Api.Endpoints;

public static class AnalyticsEndpoints
{
    public static void MapAnalyticsEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/analytics").RequireAuthorization();

        group.MapGet("/summary", async (int? days, AppDbContext db, ClaimsPrincipal user) =>
        {
            var userIdStr = user.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdStr, out int userId)) return Results.Unauthorized();
            
            var periodDays = (days.HasValue && days.Value > 0) ? days.Value : 7; 
            
            var startDate = DateTime.UtcNow.Date.AddDays(-periodDays + 1);

            var meals = await db.MealLogs
                .Include(m => m.Product)
                .Where(m => m.UserId == userId && m.ConsumedAt >= startDate)
                .ToListAsync();

            if (!meals.Any())
            {
                return Results.Ok(new AnalyticsSummaryDto { DaysCalculated = periodDays });
            }

            double totalCalories = 0, totalProtein = 0, totalFat = 0, totalCarbs = 0;

            foreach (var meal in meals)
            {
                if (meal.Product != null)
                {
                    var multiplier = meal.Grams / 100.0;
                    totalCalories += meal.Product.Calories * multiplier;
                    totalProtein += meal.Product.Protein * multiplier;
                    totalFat += meal.Product.Fat * multiplier;
                    totalCarbs += meal.Product.Carbs * multiplier;
                }
            }

            var totalMacros = totalProtein + totalFat + totalCarbs;
            double proteinPct = 0, fatPct = 0, carbsPct = 0;

            if (totalMacros > 0)
            {
                proteinPct = Math.Round((totalProtein / totalMacros) * 100, 1);
                fatPct = Math.Round((totalFat / totalMacros) * 100, 1);
                carbsPct = Math.Round((totalCarbs / totalMacros) * 100, 1);
            }

            var summary = new AnalyticsSummaryDto
            {
                DaysCalculated = periodDays,
                TotalCalories = Math.Round(totalCalories, 1),
                AverageDailyCalories = Math.Round(totalCalories / periodDays, 1),
                TotalProtein = Math.Round(totalProtein, 1),
                TotalFat = Math.Round(totalFat, 1),
                TotalCarbs = Math.Round(totalCarbs, 1),
                ProteinPercentage = proteinPct,
                FatPercentage = fatPct,
                CarbsPercentage = carbsPct
            };

            return Results.Ok(summary);
        });
    }
}