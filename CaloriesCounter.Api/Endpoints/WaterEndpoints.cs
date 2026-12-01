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

            if (dto.Milliliters <= 0) 
                return Results.BadRequest(new { message = "Volume must be positive." });

            var waterLog = new WaterLog
            {
                UserId = userId,
                Milliliters = dto.Milliliters,
                ConsumedAt = dto.ConsumedAt.HasValue
            ? DateTime.SpecifyKind(dto.ConsumedAt.Value, DateTimeKind.Utc)
            : DateTime.UtcNow
            };

            db.WaterLogs.Add(waterLog);
            await db.SaveChangesAsync();

            return Results.Ok(new 
            {
                id = waterLog.Id,
                userId = waterLog.UserId,
                milliliters = waterLog.Milliliters,
                date = waterLog.ConsumedAt.ToString("yyyy-MM-dd"),
                time = waterLog.ConsumedAt.ToString("HH:mm:ss")
            });
        });

        group.MapGet("/", async (DateOnly? date, ClaimsPrincipal principal, AppDbContext db) =>
        {
            var userIdStr = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdStr, out int userId)) return Results.Unauthorized();

            var day = date ?? DateOnly.FromDateTime(DateTime.UtcNow);
            var targetDate = day.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);
            var nextDay = targetDate.AddDays(1);
            
            var logs = await db.WaterLogs
                .Where(w => w.UserId == userId && w.ConsumedAt >= targetDate && w.ConsumedAt < nextDay)
                .ToListAsync();
            var user = await db.Users.FindAsync(userId);
            int dailyGoal = (user?.DailyWaterGoal > 0) ? user.DailyWaterGoal : 2000;

            int totalConsumed = logs.Sum(w => w.Milliliters);
            int remaining = Math.Max(0, dailyGoal - totalConsumed); 

            return Results.Ok(new
            {
                Date = targetDate.ToString("yyyy-MM-dd"),
                Goal = dailyGoal,
                Consumed = totalConsumed,
                Remaining = remaining,
                Logs = logs.Select(w => new { w.Id, w.Milliliters, Time = w.ConsumedAt.ToString("HH:mm:ss") })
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