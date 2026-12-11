using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.EntityFrameworkCore;
using Writer.Api.Configuration;
using Writer.Api.Contracts;
using Writer.Api.Data;
using Writer.Api.Endpoints;
using Writer.Api.Models;
using Writer.Api.Services;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("WriterDatabase");
if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "ConnectionStrings:WriterDatabase must be configured before starting the API.");
}

var frontendBaseUrl = builder.Configuration["Frontend:BaseUrl"];
if (!Uri.TryCreate(frontendBaseUrl, UriKind.Absolute, out var frontendUri) ||
    (frontendUri.Scheme != Uri.UriSchemeHttp && frontendUri.Scheme != Uri.UriSchemeHttps) ||
    (builder.Environment.IsProduction() && frontendUri.Scheme != Uri.UriSchemeHttps))
{
    throw new InvalidOperationException(
        "Frontend:BaseUrl must be an absolute URL and use HTTPS outside development.");
}

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
if (allowedOrigins.Length == 0)
{
    throw new InvalidOperationException("At least one Cors:AllowedOrigins value must be configured.");
}

var cookieSecurePolicy = builder.Environment.IsDevelopment()
    ? CookieSecurePolicy.SameAsRequest
    : CookieSecurePolicy.Always;
var cookiePrefix = builder.Environment.IsDevelopment() ? "Writer" : "__Host-Writer";

builder.Services.AddDbContext<WriterDbContext>(options => options.UseNpgsql(connectionString));
builder.Services.AddScoped<IUserAccountService, UserAccountService>();
builder.Services.AddScoped<IProjectService, ProjectService>();
builder.Services.AddScoped<IBookService, BookService>();
builder.Services.AddScoped<IBookExportService, BookExportService>();
builder.Services.AddScoped<IChapterService, ChapterService>();
builder.Services.AddScoped<IProjectSearchService, ProjectSearchService>();
builder.Services.AddScoped<ICharacterService, CharacterService>();
builder.Services.AddScoped<ICharacterRelationService, CharacterRelationService>();
builder.Services.AddScoped<ITimelineEventService, TimelineEventService>();
builder.Services
    .AddOptions<OllamaOptions>()
    .BindConfiguration(OllamaOptions.SectionName)
    .Validate(
        options => !options.Enabled ||
            (Uri.TryCreate(options.BaseUrl, UriKind.Absolute, out var ollamaUri) &&
             (ollamaUri.Scheme == Uri.UriSchemeHttp || ollamaUri.Scheme == Uri.UriSchemeHttps) &&
             string.IsNullOrEmpty(ollamaUri.UserInfo)),
        "AI:Ollama:BaseUrl must be an absolute HTTP or HTTPS URL when Ollama is enabled.")
    .Validate(
        options => options.AllowedModels is not null &&
            options.AllowedModels.All(model =>
                !string.IsNullOrWhiteSpace(model) && model.Length <= 200),
        "AI:Ollama:AllowedModels must contain non-empty model identifiers no longer than 200 characters.")
    .ValidateOnStart();
builder.Services.AddHttpClient<IOllamaAiService, OllamaAiService>(client =>
    client.Timeout = TimeSpan.FromMinutes(5));
builder.Services.AddValidation();
builder.Services.AddOpenApi();
builder.Services.AddProblemDetails();
builder.Services.AddCors(options => options.AddDefaultPolicy(policy =>
    policy
        .WithOrigins(allowedOrigins)
        .WithExposedHeaders("Content-Disposition")
        .AllowAnyHeader()
        .AllowAnyMethod()
        .AllowCredentials()));
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
    options.Cookie.Name = $"{cookiePrefix}.Antiforgery";
    options.Cookie.Path = "/";
    options.Cookie.HttpOnly = true;
    options.Cookie.SecurePolicy = cookieSecurePolicy;
    options.Cookie.SameSite = SameSiteMode.Strict;
});
var authenticationBuilder = builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = CookieAuthenticationDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = CookieAuthenticationDefaults.AuthenticationScheme;
        options.DefaultSignInScheme = CookieAuthenticationDefaults.AuthenticationScheme;
    })
    .AddCookie(CookieAuthenticationDefaults.AuthenticationScheme, options =>
    {
        options.Cookie.Name = $"{cookiePrefix}.Session";
        options.Cookie.Path = "/";
        options.Cookie.HttpOnly = true;
        options.Cookie.SecurePolicy = cookieSecurePolicy;
        options.Cookie.SameSite = SameSiteMode.Lax;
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
    })
    .AddCookie(AuthEndpoints.ExternalCookieScheme, options =>
    {
        options.Cookie.Name = $"{cookiePrefix}.External";
        options.Cookie.Path = "/";
        options.Cookie.HttpOnly = true;
        options.Cookie.SecurePolicy = cookieSecurePolicy;
        options.Cookie.SameSite = SameSiteMode.Lax;
        options.ExpireTimeSpan = TimeSpan.FromMinutes(10);
    });

var googleClientId = builder.Configuration["Authentication:Google:ClientId"];
var googleClientSecret = builder.Configuration["Authentication:Google:ClientSecret"];
if (!string.IsNullOrWhiteSpace(googleClientId) && !string.IsNullOrWhiteSpace(googleClientSecret))
{
    authenticationBuilder.AddGoogle(GoogleDefaults.AuthenticationScheme, options =>
    {
        options.ClientId = googleClientId;
        options.ClientSecret = googleClientSecret;
        options.SignInScheme = AuthEndpoints.ExternalCookieScheme;
        options.CallbackPath = "/signin-google";
        options.SaveTokens = false;
        options.ClaimActions.MapJsonKey("picture", "picture");
        options.Scope.Add("email");
        options.Scope.Add("profile");
    });
}

builder.Services.AddAuthorization();
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.Converters.Add(
        new JsonStringEnumConverter<CharacterCustomFieldType>(
            System.Text.Json.JsonNamingPolicy.CamelCase,
            allowIntegerValues: false));
    options.SerializerOptions.Converters.Add(
        new JsonStringEnumConverter<CharacterRelationStatus>(
            System.Text.Json.JsonNamingPolicy.CamelCase,
            allowIntegerValues: false));
    options.SerializerOptions.Converters.Add(
        new JsonStringEnumConverter<TimelineStoryPosition>(
            System.Text.Json.JsonNamingPolicy.CamelCase,
            allowIntegerValues: false));
    options.SerializerOptions.Converters.Add(
        new JsonStringEnumConverter<AiChatRole>(
            System.Text.Json.JsonNamingPolicy.CamelCase,
            allowIntegerValues: false));
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
});

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.UseAntiforgery();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapHealthEndpoints();
app.MapAuthEndpoints(frontendUri);
app.MapProjectEndpoints();
app.MapBookEndpoints();
app.MapBookExportEndpoints();
app.MapChapterEndpoints();
app.MapProjectSearchEndpoints();
app.MapCharacterEndpoints();
app.MapCharacterRelationEndpoints();
app.MapTimelineEventEndpoints();
app.MapAiEndpoints();

QuestPDF.Settings.License = QuestPDF.Infrastructure.LicenseType.Community;

app.Run();
