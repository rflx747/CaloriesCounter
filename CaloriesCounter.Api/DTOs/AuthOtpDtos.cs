namespace CaloriesCounter.Api.DTOs;

public record VerifyEmailDto(string Email, string Code);
public record ResendOtpDto(string Email);
public record ForgotPasswordDto(string Email);
public record ResetPasswordDto(string Email, string Code, string NewPassword);