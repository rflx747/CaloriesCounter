namespace CaloriesCounter.Api.Models;

public class MealLog
{
    public int Id { get; set; }
    
    public int UserId { get; set; }
    public User? User { get; set; }

    public int ProductId { get; set; }
    public Product? Product { get; set; }

    public double Grams { get; set; }
    public DateTime ConsumedAt { get; set; } = DateTime.UtcNow;
    public MealType MealType { get; set; }
}