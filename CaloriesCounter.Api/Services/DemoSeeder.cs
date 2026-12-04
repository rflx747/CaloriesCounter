using CaloriesCounter.Api.Data;
using CaloriesCounter.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CaloriesCounter.Api.Services;

public class DemoSeeder
{
    private const string DemoEmail = "demo@caloriescounter.app";
    private static readonly SemaphoreSlim SeedLock = new(1, 1);

    private enum DayProfile
    {
        Below,
        OnTarget,
        Over
    }

    public async Task<User> EnsureDemoAccountAsync(AppDbContext db, DateTime? targetDate = null, bool forceReset = false)
    {
        await SeedLock.WaitAsync();
        try
        {
            var user = await db.Users.FirstOrDefaultAsync(u => u.Email == DemoEmail);
            if (user is null)
            {
                user = new User
                {
                    Email = DemoEmail,
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword(Guid.NewGuid().ToString()),
                    IsEmailVerified = true
                };
                ApplyDefaultProfile(user);
                db.Users.Add(user);
                await db.SaveChangesAsync();
            }
            else if (forceReset)
            {
                ApplyDefaultProfile(user);
                await db.SaveChangesAsync();
            }

            var today = targetDate.HasValue
                ? DateTime.SpecifyKind(targetDate.Value.Date, DateTimeKind.Utc)
                : DateTime.UtcNow.Date;

            if (!forceReset)
            {
                var latestMealDate = await db.MealLogs
                    .Where(m => m.UserId == user.Id)
                    .MaxAsync(m => (DateTime?)m.ConsumedAt);

                if (latestMealDate.HasValue && latestMealDate.Value.Date == today)
                {
                    return user;
                }
            }

            var globalProducts = await db.Products
                .Where(p => p.UserId == null)
                .AsNoTracking()
                .ToListAsync();

            var products = globalProducts
                .DistinctBy(p => p.Name, StringComparer.OrdinalIgnoreCase)
                .ToDictionary(p => p.Name, StringComparer.OrdinalIgnoreCase);

            if (products.Count == 0)
            {
                return user;
            }

            await db.MealLogs.Where(m => m.UserId == user.Id).ExecuteDeleteAsync();
            await db.WaterLogs.Where(w => w.UserId == user.Id).ExecuteDeleteAsync();
            await db.Products.Where(p => p.UserId == user.Id).ExecuteDeleteAsync();

            var mealLogs = new List<MealLog>();
            var waterLogs = new List<WaterLog>();

            for (var offset = 29; offset >= 0; offset--)
            {
                var day = today.AddDays(-offset);
                var rng = new Random(day.Year * 10000 + day.Month * 100 + day.Day);
                var dayProfile = GetDayProfile(offset, rng);
                var variant = offset % 2;
                var baseScale = variant == 0 ? 1.18 : 0.87;
                var scale = baseScale * (dayProfile switch
                {
                    DayProfile.Below => 0.78 + rng.NextDouble() * 0.06,
                    DayProfile.Over => 1.00 + rng.NextDouble() * 0.05,
                    _ => 0.96 + rng.NextDouble() * 0.08
                });

                if (variant == 0)
                {
                    AddMeal(mealLogs, products, user.Id, "Oatmeal (Cooked in Water)", RoundGrams(300 * scale), day, 8, 15, MealType.Breakfast);
                    AddMeal(mealLogs, products, user.Id, "Plain Greek Yogurt", RoundGrams(140 * scale), day, 8, 15, MealType.Breakfast);
                    AddMeal(mealLogs, products, user.Id, "Banana", RoundGrams(140 * scale), day, 8, 20, MealType.Breakfast);
                    AddMeal(mealLogs, products, user.Id, "Peanuts (Roasted)", RoundGrams(25 * scale), day, 8, 20, MealType.Breakfast);
                    AddMeal(mealLogs, products, user.Id, "Honey", RoundGrams(20 * scale), day, 8, 20, MealType.Breakfast);

                    AddMeal(mealLogs, products, user.Id, "Chicken Breast (Pan-fried)", RoundGrams(150 * scale), day, 13, 10, MealType.Lunch);
                    AddMeal(mealLogs, products, user.Id, "White Rice (Cooked)", RoundGrams(300 * scale), day, 13, 10, MealType.Lunch);
                    AddMeal(mealLogs, products, user.Id, "Cucumber", RoundGrams(100 * scale), day, 13, 15, MealType.Lunch);
                    AddMeal(mealLogs, products, user.Id, "Tomato", RoundGrams(120 * scale), day, 13, 15, MealType.Lunch);
                    AddMeal(mealLogs, products, user.Id, "Olive Oil", RoundGrams(15 * scale), day, 13, 15, MealType.Lunch);
                }
                else
                {
                    AddMeal(mealLogs, products, user.Id, "Cottage Cheese Pancakes", RoundGrams(200 * scale), day, 8, 30, MealType.Breakfast);
                    AddMeal(mealLogs, products, user.Id, "Plain Greek Yogurt", RoundGrams(120 * scale), day, 8, 30, MealType.Breakfast);
                    AddMeal(mealLogs, products, user.Id, "Banana", RoundGrams(130 * scale), day, 8, 35, MealType.Breakfast);
                    AddMeal(mealLogs, products, user.Id, "Honey", RoundGrams(20 * scale), day, 8, 35, MealType.Breakfast);

                    AddMeal(mealLogs, products, user.Id, "Chicken Breast (Boiled)", RoundGrams(130 * scale), day, 13, 25, MealType.Lunch);
                    AddMeal(mealLogs, products, user.Id, "Pasta (Cooked)", RoundGrams(300 * scale), day, 13, 25, MealType.Lunch);
                    AddMeal(mealLogs, products, user.Id, "Cucumber", RoundGrams(100 * scale), day, 13, 30, MealType.Lunch);
                    AddMeal(mealLogs, products, user.Id, "Tomato", RoundGrams(120 * scale), day, 13, 30, MealType.Lunch);
                    AddMeal(mealLogs, products, user.Id, "Olive Oil", RoundGrams(15 * scale), day, 13, 30, MealType.Lunch);
                }

                if (offset == 0)
                {
                    AddWater(waterLogs, user.Id, 350, day, 8, 0);
                    AddWater(waterLogs, user.Id, 300, day, 10, 30);
                    AddWater(waterLogs, user.Id, 450, day, 12, 45);
                    AddWater(waterLogs, user.Id, 400, day, 15, 0);
                    continue;
                }

                if (variant == 0)
                {
                    AddMeal(mealLogs, products, user.Id, "Cottage Cheese 5%", RoundGrams(130 * scale), day, 16, 20, MealType.Snack);
                    AddMeal(mealLogs, products, user.Id, "Apple", RoundGrams(170 * scale), day, 16, 20, MealType.Snack);
                    AddMeal(mealLogs, products, user.Id, "Honey", RoundGrams(20 * scale), day, 16, 25, MealType.Snack);
                    AddMeal(mealLogs, products, user.Id, "Rye Bread", RoundGrams(60 * scale), day, 16, 25, MealType.Snack);

                    AddMeal(mealLogs, products, user.Id, "Beef Tenderloin (Stewed)", RoundGrams(100 * scale), day, 19, 0, MealType.Dinner);
                    AddMeal(mealLogs, products, user.Id, "Buckwheat (Cooked)", RoundGrams(280 * scale), day, 19, 0, MealType.Dinner);
                    AddMeal(mealLogs, products, user.Id, "Tomato", RoundGrams(120 * scale), day, 19, 5, MealType.Dinner);
                }
                else
                {
                    AddMeal(mealLogs, products, user.Id, "Plain Greek Yogurt", RoundGrams(150 * scale), day, 16, 40, MealType.Snack);
                    AddMeal(mealLogs, products, user.Id, "Peanuts (Roasted)", RoundGrams(30 * scale), day, 16, 40, MealType.Snack);
                    AddMeal(mealLogs, products, user.Id, "Orange", RoundGrams(180 * scale), day, 16, 45, MealType.Snack);
                    AddMeal(mealLogs, products, user.Id, "Rye Bread", RoundGrams(50 * scale), day, 16, 45, MealType.Snack);

                    AddMeal(mealLogs, products, user.Id, "Tuna (Canned in Water)", RoundGrams(90 * scale), day, 19, 15, MealType.Dinner);
                    AddMeal(mealLogs, products, user.Id, "Bulgur (Cooked)", RoundGrams(290 * scale), day, 19, 15, MealType.Dinner);
                    AddMeal(mealLogs, products, user.Id, "Rye Bread", RoundGrams(60 * scale), day, 19, 20, MealType.Dinner);
                    AddMeal(mealLogs, products, user.Id, "Olive Oil", RoundGrams(10 * scale), day, 19, 20, MealType.Dinner);
                }

                if (dayProfile == DayProfile.Over)
                {
                    AddMeal(mealLogs, products, user.Id, "Peanuts (Roasted)", 45, day, 21, 15, MealType.Snack);
                    AddMeal(mealLogs, products, user.Id, "Banana", 130, day, 21, 15, MealType.Snack);
                    AddMeal(mealLogs, products, user.Id, "Honey", 25, day, 21, 20, MealType.Snack);
                }

                var waterGlasses = rng.Next(6, 10);
                for (var g = 0; g < waterGlasses; g++)
                {
                    var ml = rng.Next(5, 8) * 50;
                    AddWater(waterLogs, user.Id, ml, day, 8 + g, 20);
                }
            }

            db.MealLogs.AddRange(mealLogs);
            db.WaterLogs.AddRange(waterLogs);
            await db.SaveChangesAsync();

            return user;
        }
        finally
        {
            SeedLock.Release();
        }
    }

    private static DayProfile GetDayProfile(int offset, Random rng)
    {
        if (offset == 0)
        {
            return DayProfile.OnTarget;
        }

        if (offset == 2)
        {
            return DayProfile.Over;
        }

        if (offset == 4)
        {
            return DayProfile.Below;
        }

        var roll = rng.NextDouble();
        if (roll < 0.22)
        {
            return DayProfile.Over;
        }

        if (roll < 0.42)
        {
            return DayProfile.Below;
        }

        return DayProfile.OnTarget;
    }

    private static void ApplyDefaultProfile(User user)
    {
        user.Name = "Alex Demo";
        user.Age = 24;
        user.Gender = 'M';
        user.WeightKg = 76;
        user.HeightCm = 182;
        user.ActivityMultiplier = 1.375;
        user.Goal = "maintain";
        user.DailyCaloriesGoal = 2450;
        user.DailyProteinGoal = 135;
        user.DailyFatGoal = 74;
        user.DailyCarbsGoal = 311;
        user.DailyWaterGoal = 2500;
    }

    private static double RoundGrams(double value) => Math.Max(10, Math.Round(value / 5.0) * 5.0);

    private static void AddMeal(
        List<MealLog> target,
        Dictionary<string, Product> products,
        int userId,
        string productName,
        double grams,
        DateTime day,
        int hour,
        int minute,
        MealType mealType)
    {
        if (!products.TryGetValue(productName, out var product))
        {
            return;
        }

        target.Add(new MealLog
        {
            UserId = userId,
            ProductId = product.Id,
            Grams = grams,
            ConsumedAt = new DateTime(day.Year, day.Month, day.Day, hour, minute, 0, DateTimeKind.Utc),
            MealType = mealType
        });
    }

    private static void AddWater(
        List<WaterLog> target,
        int userId,
        int milliliters,
        DateTime day,
        int hour,
        int minute)
    {
        target.Add(new WaterLog
        {
            UserId = userId,
            Milliliters = milliliters,
            ConsumedAt = new DateTime(day.Year, day.Month, day.Day, hour, minute, 0, DateTimeKind.Utc)
        });
    }
}