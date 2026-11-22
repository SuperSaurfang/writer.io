using System.Security.Claims;
using Writer.Api.Models;

namespace Writer.Api.Services;

internal interface IUserAccountService
{
    Task<UserAccount?> SignInWithExternalIdentityAsync(
        string provider,
        ClaimsPrincipal principal,
        CancellationToken cancellationToken);

    Task<UserAccount?> GetByIdAsync(Guid id, CancellationToken cancellationToken);
}
