namespace CaloriesCounter.Api.Models;

public class User
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public bool IsEmailVerified { get; set; } = false;
    
    public double DailyCaloriesGoal { get; set; }
    public double DailyProteinGoal { get; set; }
    public double DailyFatGoal { get; set; }
    public double DailyCarbsGoal { get; set; }
    public int DailyWaterGoal { get; set; } 

    public int? Age { get; set; }
    public char? Gender { get; set; }
    public double? WeightKg { get; set; }
    public double? HeightCm { get; set; }
    public double? ActivityMultiplier { get; set; }
    public string? Goal { get; set; }
}