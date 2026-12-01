using StajFlow.Api.Data;
using StajFlow.Api.Entities;
using StajFlow.Api.Services;
using StajFlow.Api.Services.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StajFlow.Api.Configurations;
using System.Globalization;

CultureInfo.DefaultThreadCurrentCulture = new CultureInfo("tr-TR");
CultureInfo.DefaultThreadCurrentUICulture = new CultureInfo("tr-TR");

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")
        ?? throw new InvalidOperationException("ConnectionStrings:DefaultConnection bağlantı ayarı zorunludur.")));

builder.Services.AddScoped<IInternshipPostingService, InternshipPostingService>();
builder.Services.AddScoped<CompanyDirectoryService>();
builder.Services.AddScoped<IAuthenticationService, AuthenticationService>();
builder.Services.AddScoped<IProfileService, ProfileService>();
builder.Services.AddScoped<IStudentAccountService, StudentAccountService>();
builder.Services.AddScoped<ICompanyLogoService, CompanyLogoService>();
builder.Services.AddScoped<ICompanyPostingService, CompanyPostingService>();
builder.Services.AddScoped<IResumeService, ResumeService>();
builder.Services.AddScoped<IPdfTextExtractionService, PdfTextExtractionService>();
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton<GroqApiKeyProvider>();
builder.Services.AddSingleton<GroqTokenBudget>();
builder.Services.AddSingleton<ILlmQuotaService, LlmQuotaService>();
builder.Services.AddSingleton<ResumeTextRedactionService>();
builder.Services.AddScoped<ResumeAnalysisService>();
builder.Services.AddScoped<IResumeAnalysisService>(services => services.GetRequiredService<ResumeAnalysisService>());
builder.Services.AddScoped<PostingAnalysisService>();
builder.Services.AddSingleton<CompatibilityScorer>();
builder.Services.AddScoped<CompatibilityService>();
builder.Services.AddHostedService<AnalysisWorker>();
builder.Services.AddOptions<GroqOptions>().BindConfiguration(GroqOptions.SectionName)
    .Validate(settings => Uri.TryCreate(settings.BaseUrl, UriKind.Absolute, out var uri) && uri.Scheme == "https" &&
        string.IsNullOrEmpty(uri.UserInfo) && string.IsNullOrEmpty(uri.Query) && string.IsNullOrEmpty(uri.Fragment) &&
        settings.BaseUrl.EndsWith('/') && uri.Host.Equals("api.groq.com", StringComparison.OrdinalIgnoreCase),
        "Groq adresi geçerli bir Groq HTTPS API adresi olmalıdır.")
    .Validate(settings => !string.IsNullOrWhiteSpace(settings.Model) && settings.Model.Length <= 128 &&
        settings.Model.All(character => char.IsAsciiLetterOrDigit(character) || character is '-' or '.' or '/' or '_'), "Groq model kimliği geçersiz.")
    .Validate(settings => settings.DailyRequestLimit > 0 && settings.RequestsPerMinute > 0 &&
        settings.MaxInputCharacters > 0 && settings.MaxOutputTokens > 0 && settings.MaxResponseBytes > 0 &&
        settings.RequestTimeoutSeconds > 0 && settings.RetryBaseDelaySeconds >= 0 && settings.MaxRetryDelaySeconds > 0 &&
        settings.TokensPerMinute > settings.MaxOutputTokens && settings.DailyTokenLimit >= settings.TokensPerMinute &&
        settings.TokenSafetyMargin >= 0 && settings.ReasoningEffort is "low" or "medium" or "high",
        "Groq kullanım sınırları ve zaman aşımı ayarları geçerli olmalıdır.")
    .ValidateOnStart();
builder.Services.AddHttpClient<ILlmService, GroqService>(client => client.Timeout = Timeout.InfiniteTimeSpan)
    .ConfigurePrimaryHttpMessageHandler(() => new SocketsHttpHandler
    {
        AllowAutoRedirect = false,
        AutomaticDecompression = System.Net.DecompressionMethods.GZip | System.Net.DecompressionMethods.Deflate
    }).RemoveAllLoggers();
builder.Services.AddScoped<IStudentApplicationService, StudentApplicationService>();
builder.Services.AddScoped<ICompanyApplicationService, CompanyApplicationService>();
builder.Services.AddOptions<ResumeStorageOptions>()
    .BindConfiguration(ResumeStorageOptions.SectionName)
    .Validate(settings => settings.MaxFileSizeMb is >= 1 and <= 20, "Özgeçmiş dosya sınırı 1–20 MB arasında yapılandırılmalıdır.")
    .ValidateOnStart();

builder.Services.AddIdentity<ApplicationUser, IdentityRole>(options =>
{
    options.User.RequireUniqueEmail = true;
    options.User.AllowedUserNameCharacters = string.Empty;
    options.Password.RequiredLength = 10;
    options.Password.RequireDigit = true;
    options.Password.RequireLowercase = true;
    options.Password.RequireUppercase = false;
    options.Password.RequireNonAlphanumeric = false;
    options.Lockout.MaxFailedAccessAttempts = 5;
    options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(10);
})
    .AddEntityFrameworkStores<ApplicationDbContext>()
    .AddErrorDescriber<TurkishIdentityErrorDescriber>()
    .AddDefaultTokenProviders();

builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.Name = "__Host-StajFlow.Auth";
    options.Cookie.HttpOnly = true;
    options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
    options.Cookie.SameSite = SameSiteMode.Strict;
    options.Cookie.Path = "/";
    options.ExpireTimeSpan = TimeSpan.FromHours(8);
    options.SlidingExpiration = true;
    options.Events.OnRedirectToLogin = context =>
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        return Task.CompletedTask;
    };
    options.Events.OnRedirectToAccessDenied = context =>
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        return Task.CompletedTask;
    };
});
builder.Services.Configure<SecurityStampValidatorOptions>(options => options.ValidationInterval = TimeSpan.Zero);
builder.Services.AddAuthorization();
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
    options.Cookie.Name = "__Host-StajFlow.Csrf";
    options.Cookie.HttpOnly = true;
    options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
    options.Cookie.SameSite = SameSiteMode.Strict;
    options.Cookie.Path = "/";
});
builder.Services.AddControllersWithViews(options =>
{
    options.Filters.Add(new AutoValidateAntiforgeryTokenAttribute());
    options.ModelBindingMessageProvider.SetMissingRequestBodyRequiredValueAccessor(() => "İstek gövdesi zorunludur.");
    options.ModelBindingMessageProvider.SetValueMustNotBeNullAccessor(_ => "Bu alan boş bırakılamaz.");
    options.ModelBindingMessageProvider.SetValueIsInvalidAccessor(_ => "Gönderilen değer geçersiz.");
    options.ModelBindingMessageProvider.SetAttemptedValueIsInvalidAccessor((_, _) => "Gönderilen değer geçersiz.");
    options.ModelBindingMessageProvider.SetNonPropertyAttemptedValueIsInvalidAccessor(_ => "Gönderilen değer geçersiz.");
    options.ModelBindingMessageProvider.SetUnknownValueIsInvalidAccessor(_ => "Gönderilen değer geçersiz.");
    options.ModelBindingMessageProvider.SetNonPropertyUnknownValueIsInvalidAccessor(() => "Gönderilen değer geçersiz.");
})
    .AddJsonOptions(options => options.AllowInputFormatterExceptionMessages = false)
    .ConfigureApiBehaviorOptions(options =>
    {
        foreach (var (status, title) in new[] { (400, "Geçersiz istek"), (401, "Giriş yapmanız gerekiyor"),
                     (403, "Erişim yetkiniz yok"), (404, "Kayıt bulunamadı"), (500, "Sunucu hatası") })
            options.ClientErrorMapping[status].Title = title;

        options.InvalidModelStateResponseFactory = actionContext =>
        {
            var errors = actionContext.ModelState.Where(field => field.Value?.Errors.Count > 0)
                .ToDictionary(field => field.Key, field => field.Value!.Errors.Select(error =>
                    field.Key.StartsWith('$') || error.Exception is not null || string.IsNullOrWhiteSpace(error.ErrorMessage)
                        ? "Gönderilen bilgiler geçersiz." : error.ErrorMessage).ToArray());
            return new BadRequestObjectResult(new ValidationProblemDetails(errors) { Title = "Bilgileri kontrol edin." });
        };
    });
builder.Services.AddOpenApi();

const string frontendDevelopmentPolicy = "FrontendDevelopment";
if (builder.Environment.IsDevelopment())
{
    builder.Services.AddCors(options =>
        options.AddPolicy(frontendDevelopmentPolicy, policy =>
            policy.WithOrigins("https://localhost:5173")
                .WithMethods("GET", "POST", "PUT", "DELETE")
                .WithHeaders("Accept", "Content-Type", "X-CSRF-TOKEN")
                .AllowCredentials()));
}

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseRouting();
if (app.Environment.IsDevelopment())
{
    app.UseCors(frontendDevelopmentPolicy);
}

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
