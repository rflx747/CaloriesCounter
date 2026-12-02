using System.Security.Claims;
using CaloriesCounter.Api.Data;
using CaloriesCounter.Api.DTOs;
using Microsoft.EntityFrameworkCore;
using FluentValidation;
namespace CaloriesCounter.Api.Endpoints;

public static class ProfileEndpoints
{
    public static void MapProfileEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/profile").RequireAuthorization();

        group.MapPost("/calculate", async (UserProfileDto dto, IValidator<UserProfileDto> validator, ClaimsPrincipal principal, AppDbContext db) =>
        {
            var validationResult = await validator.ValidateAsync(dto);
            if (!validationResult.IsValid)
            {
                return Results.ValidationProblem(validationResult.ToDictionary());
            }
            var userIdStr = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdStr, out int userId)) return Results.Unauthorized();

            var user = await db.Users.FindAsync(userId);
            if (user == null) return Results.NotFound();

            double bmr = (10 * dto.WeightKg) + (6.25 * dto.HeightCm) - (5 * dto.Age);
            bmr = char.ToUpper(dto.Gender) == 'M' ? bmr + 5 : bmr - 161;
            double tdee = bmr * dto.ActivityMultiplier;

            double targetCalories = tdee;
            double proteinPerKg = 1.8;
            double fatPerKg = 1.0;

            switch (dto.Goal.ToLower())
            {
                case "cut":
                    targetCalories = tdee * 0.85;
                    proteinPerKg = 2.0;
                    fatPerKg = 0.9;
                    break;
                case "bulk":
                    targetCalories = tdee * 1.15;
                    proteinPerKg = 2.0;
                    fatPerKg = 1.2;
                    break;
            }

            double baseWater = dto.WeightKg * 30.0;
            double activityWaterBonus = 0;

            if (dto.ActivityMultiplier >= 1.9) activityWaterBonus = 1200;
            else if (dto.ActivityMultiplier >= 1.725) activityWaterBonus = 800;
            else if (dto.ActivityMultiplier >= 1.55) activityWaterBonus = 500;
            else if (dto.ActivityMultiplier >= 1.375) activityWaterBonus = 300;

            int rawWater = (int)Math.Round(baseWater + activityWaterBonus);
            user.DailyWaterGoal = Math.Clamp(rawWater, 1500, 5000);
            user.DailyCaloriesGoal = Math.Round(targetCalories);

            double rawProtein = dto.WeightKg * proteinPerKg;
            double rawFat = dto.WeightKg * fatPerKg;
            double usedCalories = (rawProtein * 4.0) + (rawFat * 9.0);
            double remainingCaloriesForCarbs = targetCalories - usedCalories;

            double minCarbCalories = targetCalories * 0.20;

            if (remainingCaloriesForCarbs < minCarbCalories)
            {
                user.DailyProteinGoal = Math.Round((targetCalories * 0.40) / 4.0);
                user.DailyFatGoal = Math.Round((targetCalories * 0.30) / 9.0);
                user.DailyCarbsGoal = Math.Round((targetCalories * 0.30) / 4.0);
            }
            else
            {
                user.DailyProteinGoal = Math.Round(rawProtein);
                user.DailyFatGoal = Math.Round(rawFat);
                user.DailyCarbsGoal = Math.Round(remainingCaloriesForCarbs / 4.0);
            }
            user.Name = dto.Name.Trim();
            user.Age = dto.Age;
            user.Gender = dto.Gender;
            user.WeightKg = dto.WeightKg;
            user.HeightCm = dto.HeightCm;
            user.ActivityMultiplier = dto.ActivityMultiplier;
            user.Goal = dto.Goal;
            await db.SaveChangesAsync();

            return Results.Ok(new
            {
                Message = "Profile goals successfully calculated and saved",
                GoalApplied = dto.Goal,
                Goals = new 
                {   water = user.DailyWaterGoal,
                    Calories = Math.Round(user.DailyCaloriesGoal),
                    Protein = Math.Round(user.DailyProteinGoal),
                    Fat = Math.Round(user.DailyFatGoal),
                    Carbs = Math.Round(user.DailyCarbsGoal)
                }
            });
        });

        group.MapGet("/", async (ClaimsPrincipal user, AppDbContext db) =>
        {
            var userIdString = user.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdString, out var userId)) 
                return Results.Unauthorized();

            var dbUser = await db.Users.FindAsync(userId);
            if (dbUser == null) 
                return Results.NotFound(new { message = "User not found." });

            return Results.Ok(new
            {
                id = dbUser.Id,
                name = dbUser.Name,
                email = dbUser.Email,
                dailyCaloriesGoal = dbUser.DailyCaloriesGoal,
                dailyProteinGoal = dbUser.DailyProteinGoal,
                dailyFatGoal = dbUser.DailyFatGoal,
                dailyCarbsGoal = dbUser.DailyCarbsGoal,
                dailyWaterGoal = dbUser.DailyWaterGoal,
                dbUser.Age,
                dbUser.Gender,
                dbUser.WeightKg,
                dbUser.HeightCm,
                dbUser.ActivityMultiplier,
                dbUser.Goal
            });
        });

       group.MapPut("/", async (UpdateGoalsDto dto, IValidator<UpdateGoalsDto> validator, ClaimsPrincipal user, AppDbContext db) =>
       {
            var validationResult = await validator.ValidateAsync(dto);
            if (!validationResult.IsValid)
                return Results.ValidationProblem(validationResult.ToDictionary());

            var userIdString = user.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdString, out var userId))
                return Results.Unauthorized();

            var dbUser = await db.Users.FindAsync(userId);
            if (dbUser == null)
                return Results.NotFound(new { message = "User not found." });

            if (!string.IsNullOrWhiteSpace(dto.Name))
                dbUser.Name = dto.Name.Trim();

            dbUser.DailyCaloriesGoal = dto.DailyCaloriesGoal;
            dbUser.DailyProteinGoal = dto.DailyProteinGoal;
            dbUser.DailyFatGoal = dto.DailyFatGoal;
            dbUser.DailyCarbsGoal = dto.DailyCarbsGoal;
            dbUser.DailyWaterGoal = dto.DailyWaterGoal;

            await db.SaveChangesAsync();

            return Results.Ok(new { message = "Profile goals updated successfully." });
        });
    }
}