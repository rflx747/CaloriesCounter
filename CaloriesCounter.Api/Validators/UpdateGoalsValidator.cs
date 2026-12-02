using CaloriesCounter.Api.DTOs;
using FluentValidation;

namespace CaloriesCounter.Api.Validators;

public class UpdateGoalsValidator : AbstractValidator<UpdateGoalsDto>
{
    public UpdateGoalsValidator()
    {
        RuleFor(x => x.DailyCaloriesGoal)
            .InclusiveBetween(500.0, 10000.0)
            .WithMessage("Daily calorie goal must be between 500 and 10000.");

        RuleFor(x => x.DailyProteinGoal)
            .InclusiveBetween(1.0, 1000.0)
            .WithMessage("Daily protein goal must be between 1 and 1000 g.");

        RuleFor(x => x.DailyFatGoal)
            .InclusiveBetween(1.0, 500.0)
            .WithMessage("Daily fat goal must be between 1 and 500 g.");

        RuleFor(x => x.DailyCarbsGoal)
            .InclusiveBetween(1.0, 1500.0)
            .WithMessage("Daily carbs goal must be between 1 and 1500 g.");

        RuleFor(x => x.DailyWaterGoal)
            .InclusiveBetween(250, 10000)
            .WithMessage("Daily water goal must be between 250 and 10000 ml.");

        When(x => x.Name is not null, () =>
        {
            RuleFor(x => x.Name)
                .Must(name => !string.IsNullOrWhiteSpace(name) && name.Trim().Length is >= 2 and <= 30)
                .WithMessage("Name must be between 2 and 30 characters.");
        });
    }
}