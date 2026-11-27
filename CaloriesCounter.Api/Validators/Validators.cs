using FluentValidation;
using CaloriesCounter.Api.DTOs;

namespace CaloriesCounter.Api.Validators;

public class UserProfileDtoValidator : AbstractValidator<UserProfileDto>
{
    private static readonly string[] AllowedGoals = ["cut", "maintain", "bulk"];
    private static readonly char[] AllowedGenders = ['M', 'F', 'm', 'f'];

    public UserProfileDtoValidator()
    {
        RuleFor(x => x.Name)
            .Must(name => !string.IsNullOrWhiteSpace(name) && name.Trim().Length is >= 2 and <= 30)
            .WithMessage("Name must be between 2 and 30 characters.");

        RuleFor(x => x.Age)
            .InclusiveBetween(14, 100)
            .WithMessage("Age must be between 14 and 100 years.");

        RuleFor(x => x.Gender)
            .Must(g => AllowedGenders.Contains(g))
            .WithMessage("Gender must be 'M' or 'F'.");

        RuleFor(x => x.WeightKg)
            .InclusiveBetween(30.0, 300.0)
            .WithMessage("Weight must be between 30 and 300 kg.");

        RuleFor(x => x.HeightCm)
            .InclusiveBetween(100.0, 250.0)
            .WithMessage("Height must be between 100 and 250 cm.");

        RuleFor(x => x.ActivityMultiplier)
            .InclusiveBetween(1.2, 1.9)
            .WithMessage("Activity multiplier must be between 1.2 and 1.9.");

        RuleFor(x => x.Goal)
            .Must(goal => !string.IsNullOrWhiteSpace(goal) && AllowedGoals.Contains(goal.Trim().ToLower()))
            .WithMessage("Goal must be either 'Cut', 'Maintain', or 'Bulk'.");
    }
}