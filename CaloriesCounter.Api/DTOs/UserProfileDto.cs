namespace CaloriesCounter.Api.DTOs;

public class UserProfileDto
{
    public int Age { get; set; }
    public char Gender { get; set; }
    public double WeightKg { get; set; }
    public double HeightCm { get; set; }
    public double ActivityMultiplier { get; set; }
    public string Goal { get; set; } = "Maintain"; // "Cut", "Maintain", "Bulk"
}