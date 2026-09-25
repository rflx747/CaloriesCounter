namespace CaloriesCounter.Api.DTOs;

public class UserRegisterDto
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public double DailyCaloriesGoal { get; set; }
    public double DailyProteinGoal { get; set; }
    public double DailyFatGoal { get; set; }
    public double DailyCarbsGoal { get; set; }
}