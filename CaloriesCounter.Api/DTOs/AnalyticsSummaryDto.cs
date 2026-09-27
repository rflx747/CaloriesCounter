namespace CaloriesCounter.Api.DTOs;

public class AnalyticsSummaryDto
{
    public int DaysCalculated { get; set; }
    public double TotalCalories { get; set; }
    public double AverageDailyCalories { get; set; }
    
    public double TotalProtein { get; set; }
    public double TotalFat { get; set; }
    public double TotalCarbs { get; set; }

    public double ProteinPercentage { get; set; }
    public double FatPercentage { get; set; }
    public double CarbsPercentage { get; set; }
}