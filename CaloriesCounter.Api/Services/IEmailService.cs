namespace CaloriesCounter.Api.Services;

public interface IEmailService
{
    Task SendOtpAsync(string toEmail, string subject, string code);
}