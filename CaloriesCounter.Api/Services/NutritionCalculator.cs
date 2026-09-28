namespace CaloriesCounter.Api.Services;

public enum Gender { Male, Female }

public static class NutritionCalculator
{
    public static double CalculateNutrient(double amountPer100g, double grams)
    {
        if (grams <= 0) return 0;
        return Math.Round((amountPer100g * grams) / 100.0, 1);
    }

    public static double CalculatePercentage(double nutrientGrams, double totalMacrosGrams)
    {
        if (totalMacrosGrams <= 0) return 0;
        return Math.Round((nutrientGrams / totalMacrosGrams) * 100.0, 1);
    }

    public static double CalculateBmr(Gender gender, double weightKg, double heightCm, int ageYears)
    {
        if (weightKg <= 0) throw new ArgumentOutOfRangeException(nameof(weightKg), "Weight must be greater than zero");
        if (heightCm <= 0) throw new ArgumentOutOfRangeException(nameof(heightCm), "Height must be greater than zero");
        if (ageYears <= 0 || ageYears > 150) throw new ArgumentOutOfRangeException(nameof(ageYears), "Age must be between 1 and 150");
        if (!Enum.IsDefined(typeof(Gender), gender)) throw new ArgumentException("Invalid gender", nameof(gender));

        double baseBmr = (10 * weightKg) + (6.25 * heightCm) - (5 * ageYears);
        
        return gender == Gender.Male ? baseBmr + 5 : baseBmr - 161;
    }

    public static double CalculateTdee(double bmr, double activityMultiplier)
    {
        return bmr * activityMultiplier;
    }
}