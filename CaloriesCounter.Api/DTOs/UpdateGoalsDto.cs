namespace CaloriesCounter.Api.DTOs;

public record UpdateGoalsDto(
    double DailyCaloriesGoal,
    double DailyProteinGoal,
    double DailyFatGoal,
    double DailyCarbsGoal,
    int DailyWaterGoal,
    string? Name = null
);