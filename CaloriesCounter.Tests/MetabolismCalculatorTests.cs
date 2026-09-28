using CaloriesCounter.Api.Services;
using Xunit;

namespace CaloriesCounter.Tests;

public class MetabolismCalculatorTests
{
    [Fact]
    public void CalculateBmr_TypicalMale_ReturnsCorrectValue()
    {
        var result = NutritionCalculator.CalculateBmr(Gender.Male, 80, 180, 25);
        Assert.Equal(1805, result);
    }

    [Fact]
    public void CalculateBmr_TypicalFemale_ReturnsCorrectValue()
    {
        var result = NutritionCalculator.CalculateBmr(Gender.Female, 60, 165, 25);
        Assert.Equal(1345.25, result);
    }

    [Fact]
    public void CalculateBmr_EdgeCaseAge_ReturnsCorrectValue()
    {
        var result = NutritionCalculator.CalculateBmr(Gender.Male, 60, 160, 13);
        Assert.Equal(1540, result);
    }

    [Fact]
    public void CalculateBmr_WeightIsZero_ThrowsArgumentOutOfRangeException()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => 
            NutritionCalculator.CalculateBmr(Gender.Male, 0, 180, 25));
    }

    [Fact]
    public void CalculateBmr_HeightIsNegative_ThrowsArgumentOutOfRangeException()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => 
            NutritionCalculator.CalculateBmr(Gender.Female, 60, -10, 25));
    }

    [Theory]
    [InlineData(1.2, 2400)]   
    [InlineData(1.375, 2750)] 
    [InlineData(1.55, 3100)]  
    [InlineData(1.725, 3450)] 
    [InlineData(1.9, 3800)]   
    public void CalculateTdee_WithDifferentActivityLevels_ReturnsCorrectValue(double multiplier, double expectedTdee)
    {
        double bmr = 2000;
        var result = NutritionCalculator.CalculateTdee(bmr, multiplier);
        Assert.Equal(expectedTdee, result);
    }
}