using System.Security.Claims;
using CaloriesCounter.Api.Data;
using CaloriesCounter.Api.DTOs;
using Microsoft.EntityFrameworkCore;

namespace CaloriesCounter.Api.Endpoints;

public static class AnalyticsEndpoints
{
    public static void MapAnalyticsEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/analytics").RequireAuthorization();

        group.MapGet("/summary", async (int? days, string? endDate, ClaimsPrincipal principal, AppDbContext db) =>
        {
            var userIdClaim = principal.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out int userId))
                return Results.Unauthorized();

            var user = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId);
            if (user is null)
                return Results.NotFound();

            int periodDays = Math.Clamp(days ?? 7, 1, 90);
            DateTime todayUtc = DateTime.UtcNow.Date;
            DateTime maxAllowedDate = todayUtc.AddDays(1);
            DateTime inclusiveEndDate = todayUtc;

            if (!string.IsNullOrWhiteSpace(endDate) &&
                DateTime.TryParseExact(
                    endDate,
                    "yyyy-MM-dd",
                    System.Globalization.CultureInfo.InvariantCulture,
                    System.Globalization.DateTimeStyles.None,
                    out var parsedEnd))
            {
                var parsedUtc = DateTime.SpecifyKind(parsedEnd.Date, DateTimeKind.Utc);
                inclusiveEndDate = parsedUtc > maxAllowedDate ? maxAllowedDate : parsedUtc;
            }

            DateTime rangeEnd = inclusiveEndDate.AddDays(1);
            DateTime startDate = rangeEnd.AddDays(-periodDays);

            var meals = await db.MealLogs
                .AsNoTracking()
                .Where(m => m.UserId == userId && m.Product != null && m.ConsumedAt >= startDate && m.ConsumedAt < rangeEnd)
                .Select(m => new
                {
                    m.ConsumedAt,
                    Calories = m.Product!.Calories * (m.Grams / 100.0),
                    Protein = m.Product!.Protein * (m.Grams / 100.0),
                    Fat = m.Product!.Fat * (m.Grams / 100.0),
                    Carbs = m.Product!.Carbs * (m.Grams / 100.0)
                })
                .ToListAsync();

            var waterLogs = await db.WaterLogs
                .AsNoTracking()
                .Where(w => w.UserId == userId && w.ConsumedAt >= startDate && w.ConsumedAt < rangeEnd)
                .Select(w => new
                {
                    w.ConsumedAt,
                    w.Milliliters
                })
                .ToListAsync();

            var mealsByDate = meals
                .GroupBy(m => m.ConsumedAt.Date)
                .ToDictionary(
                    g => g.Key,
                    g => new
                    {
                        Calories = g.Sum(x => x.Calories),
                        Protein = g.Sum(x => x.Protein),
                        Fat = g.Sum(x => x.Fat),
                        Carbs = g.Sum(x => x.Carbs)
                    });

            var waterByDate = waterLogs
                .GroupBy(w => w.ConsumedAt.Date)
                .ToDictionary(
                    g => g.Key,
                    g => g.Sum(x => x.Milliliters));

            var dailyBreakdown = new List<DailyAnalyticsDto>(periodDays);
            for (int i = 0; i < periodDays; i++)
            {
                DateTime currentDay = startDate.AddDays(i);
                mealsByDate.TryGetValue(currentDay, out var dayMeals);
                waterByDate.TryGetValue(currentDay, out int dayWater);

                dailyBreakdown.Add(new DailyAnalyticsDto(
                    Date: currentDay.ToString("yyyy-MM-dd"),
                    Calories: Math.Round(dayMeals?.Calories ?? 0, 1),
                    Protein: Math.Round(dayMeals?.Protein ?? 0, 1),
                    Fat: Math.Round(dayMeals?.Fat ?? 0, 1),
                    Carbs: Math.Round(dayMeals?.Carbs ?? 0, 1),
                    WaterMl: dayWater
                ));
            }

            int daysLogged = mealsByDate.Count;
            int waterDaysLogged = waterByDate.Count;

            double tolerance = user.DailyCaloriesGoal * 0.10;
            int daysOnTarget = user.DailyCaloriesGoal > 0
                ? mealsByDate.Values.Count(d => Math.Abs(d.Calories - user.DailyCaloriesGoal) <= tolerance)
                : 0;

            double totalCalories = meals.Sum(m => m.Calories);
            double totalProtein = meals.Sum(m => m.Protein);
            double totalFat = meals.Sum(m => m.Fat);
            double totalCarbs = meals.Sum(m => m.Carbs);
            int totalWaterMl = waterLogs.Sum(w => w.Milliliters);

            double avgCalories = daysLogged > 0 ? Math.Round(totalCalories / daysLogged, 1) : 0;
            double avgProtein = daysLogged > 0 ? Math.Round(totalProtein / daysLogged, 1) : 0;
            double avgFat = daysLogged > 0 ? Math.Round(totalFat / daysLogged, 1) : 0;
            double avgCarbs = daysLogged > 0 ? Math.Round(totalCarbs / daysLogged, 1) : 0;
            int avgWaterMl = waterDaysLogged > 0 ? (int)Math.Round((double)totalWaterMl / waterDaysLogged) : 0;

            double proteinKcal = totalProtein * 4.0;
            double fatKcal = totalFat * 9.0;
            double carbsKcal = totalCarbs * 4.0;
            double totalMacroKcal = proteinKcal + fatKcal + carbsKcal;

            double proteinPct = totalMacroKcal > 0 ? Math.Round((proteinKcal / totalMacroKcal) * 100, 1) : 0;
            double fatPct = totalMacroKcal > 0 ? Math.Round((fatKcal / totalMacroKcal) * 100, 1) : 0;
            double carbsPct = totalMacroKcal > 0 ? Math.Round(100.0 - proteinPct - fatPct, 1) : 0;

            var summary = new AnalyticsSummaryDto(
                DaysCalculated: periodDays,
                DaysLogged: daysLogged,
                DaysOnTarget: daysOnTarget,
                TotalCalories: Math.Round(totalCalories, 1),
                TotalProtein: Math.Round(totalProtein, 1),
                TotalFat: Math.Round(totalFat, 1),
                TotalCarbs: Math.Round(totalCarbs, 1),
                TotalWaterMl: totalWaterMl,
                AverageDailyCalories: avgCalories,
                AverageDailyProtein: avgProtein,
                AverageDailyFat: avgFat,
                AverageDailyCarbs: avgCarbs,
                AverageDailyWaterMl: avgWaterMl,
                ProteinPercentage: proteinPct,
                FatPercentage: fatPct,
                CarbsPercentage: carbsPct,
                CaloriesGoal: user.DailyCaloriesGoal,
                ProteinGoal: user.DailyProteinGoal,
                FatGoal: user.DailyFatGoal,
                CarbsGoal: user.DailyCarbsGoal,
                WaterGoalMl: user.DailyWaterGoal,
                DailyBreakdown: dailyBreakdown
            );

            return Results.Ok(summary);
        });
    }
}