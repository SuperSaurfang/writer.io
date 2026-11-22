using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Writer.Api.Data;
using Writer.Api.Models;

namespace Writer.Api.Services;

internal sealed class UserAccountService(WriterDbContext dbContext) : IUserAccountService
{
    public async Task<UserAccount?> SignInWithExternalIdentityAsync(
        string provider,
        ClaimsPrincipal principal,
        CancellationToken cancellationToken)
    {
        var subject = principal.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(subject))
        {
            return null;
        }

        var now = DateTimeOffset.UtcNow;
        var login = await dbContext.ExternalLogins
            .Include(externalLogin => externalLogin.UserAccount)
            .SingleOrDefaultAsync(
                externalLogin => externalLogin.Provider == provider && externalLogin.Subject == subject,
                cancellationToken);

        if (login is null)
        {
            var user = new UserAccount
            {
                Email = principal.FindFirstValue(ClaimTypes.Email),
                DisplayName = principal.FindFirstValue(ClaimTypes.Name),
                CreatedAt = now,
                LastLoginAt = now,
            };
            login = new ExternalLogin
            {
                Provider = provider,
                Subject = subject,
                Email = user.Email,
                UserAccount = user,
            };
            dbContext.ExternalLogins.Add(login);
        }
        else
        {
            login.Email = principal.FindFirstValue(ClaimTypes.Email);
            login.UserAccount.Email = login.Email;
            login.UserAccount.DisplayName = principal.FindFirstValue(ClaimTypes.Name);
            login.UserAccount.LastLoginAt = now;
        }

        await dbContext.SaveChangesAsync(cancellationToken);
        return login.UserAccount;
    }

    public Task<UserAccount?> GetByIdAsync(Guid id, CancellationToken cancellationToken) =>
        dbContext.UserAccounts.SingleOrDefaultAsync(user => user.Id == id, cancellationToken);
}
