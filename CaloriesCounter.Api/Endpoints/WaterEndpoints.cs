using CaloriesCounter.Api.Data;
using CaloriesCounter.Api.Models;
using CaloriesCounter.Api.DTOs;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace CaloriesCounter.Api.Endpoints;

public static class WaterEndpoints
{
    public static void MapWaterEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/water").RequireAuthorization();

        group.MapPost("/", async (WaterLogCreateDto dto, ClaimsPrincipal principal, AppDbContext db) =>
        {
            var userIdStr = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdStr, out int userId)) return Results.Unauthorized();

            var waterLog = new WaterLog
            {
                UserId = userId,
                Milliliters = dto.Milliliters,
                ConsumedAt = DateTime.UtcNow
            };

            db.WaterLogs.Add(waterLog);
            await db.SaveChangesAsync();

            return Results.Ok(waterLog);
        });

        group.MapGet("/today", async (ClaimsPrincipal principal, AppDbContext db) =>
        {
            var userIdStr = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdStr, out int userId)) return Results.Unauthorized();

            var today = DateTime.UtcNow.Date;
            
            var logs = await db.WaterLogs
                .Where(w => w.UserId == userId && w.ConsumedAt >= today)
                .ToListAsync();

            var user = await db.Users.FindAsync(userId);
            int dailyGoal = (user?.DailyWaterGoal > 0) ? user.DailyWaterGoal : 2000;

            int totalConsumed = logs.Sum(w => w.Milliliters);
            int remaining = Math.Max(0, dailyGoal - totalConsumed); 

            return Results.Ok(new
            {
                Date = today.ToString("yyyy-MM-dd"),
                Goal = dailyGoal,
                Consumed = totalConsumed,
                Remaining = remaining,
                Logs = logs.Select(w => new { w.Id, w.Milliliters, Time = w.ConsumedAt.ToString("HH:mm") })
            });
        });

        group.MapDelete("/{id}", async (int id, ClaimsPrincipal user, AppDbContext db) =>
        {
            var userIdString = user.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdString, out var userId)) 
                return Results.Unauthorized();

            var waterLog = await db.WaterLogs
                .FirstOrDefaultAsync(w => w.Id == id && w.UserId == userId);

            if (waterLog == null) 
                return Results.NotFound(new { message = "Water log not found." });

            db.WaterLogs.Remove(waterLog);
            await db.SaveChangesAsync();

            return Results.Ok(new { message = "Water log deleted successfully." });
        });
    }
}