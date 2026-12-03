namespace CaloriesCounter.Api.DTOs;

public record DailyAnalyticsDto(
    string Date,
    double Calories,
    double Protein,
    double Fat,
    double Carbs,
    int WaterMl
);

public record AnalyticsSummaryDto(
    int DaysCalculated,
    int DaysLogged,
    int DaysOnTarget,
    double TotalCalories,
    double TotalProtein,
    double TotalFat,
    double TotalCarbs,
    int TotalWaterMl,
    double AverageDailyCalories,
    double AverageDailyProtein,
    double AverageDailyFat,
    double AverageDailyCarbs,
    int AverageDailyWaterMl,
    double ProteinPercentage,
    double FatPercentage,
    double CarbsPercentage,
    double CaloriesGoal,
    double ProteinGoal,
    double FatGoal,
    double CarbsGoal,
    int WaterGoalMl,
    List<DailyAnalyticsDto> DailyBreakdown
);