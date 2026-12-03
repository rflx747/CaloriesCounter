using System.Net.Http.Json;

namespace CaloriesCounter.Api.Services;

public class EmailService : IEmailService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IConfiguration _configuration;
    private readonly ILogger<EmailService> _logger;

    public EmailService(
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration,
        ILogger<EmailService> logger)
    {
        _httpClientFactory = httpClientFactory;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task SendOtpAsync(string toEmail, string subject, string code)
    {
        var apiKey = _configuration["Brevo:ApiKey"];
        var senderEmail = _configuration["Brevo:SenderEmail"];

        if (string.IsNullOrWhiteSpace(apiKey) || string.IsNullOrWhiteSpace(senderEmail))
        {
            _logger.LogInformation("OTP CODE for {Email} ({Subject}): {Code}", toEmail, subject, code);
            return;
        }

        var client = _httpClientFactory.CreateClient();
        using var request = new HttpRequestMessage(HttpMethod.Post, "https://api.brevo.com/v3/smtp/email");
        request.Headers.Add("api-key", apiKey);

        var payload = new
        {
            sender = new { name = "CaloriesCounter", email = senderEmail },
            to = new[] { new { email = toEmail } },
            subject,
            htmlContent = $"<h2>CaloriesCounter</h2><p>Your code is: <strong style='font-size:24px;letter-spacing:4px;'>{code}</strong></p><p>This code expires in 10 minutes.</p>"
        };

        request.Content = JsonContent.Create(payload);

        var response = await client.SendAsync(request);
        if (!response.IsSuccessStatusCode)
        {
            var body = await response.Content.ReadAsStringAsync();
            _logger.LogError("Brevo email failed ({StatusCode}): {Body}", response.StatusCode, body);
        }
    }
}