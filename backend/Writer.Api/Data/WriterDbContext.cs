using Microsoft.EntityFrameworkCore;
using Writer.Api.Models;

namespace Writer.Api.Data;

internal sealed class WriterDbContext(DbContextOptions<WriterDbContext> options) : DbContext(options)
{
    public DbSet<UserAccount> UserAccounts => Set<UserAccount>();

    public DbSet<ExternalLogin> ExternalLogins => Set<ExternalLogin>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<UserAccount>(entity =>
        {
            entity.HasKey(user => user.Id);
            entity.Property(user => user.Email).HasMaxLength(320);
            entity.Property(user => user.DisplayName).HasMaxLength(200);
        });

        modelBuilder.Entity<ExternalLogin>(entity =>
        {
            entity.HasKey(login => login.Id);
            entity.Property(login => login.Provider).HasMaxLength(50).IsRequired();
            entity.Property(login => login.Subject).HasMaxLength(200).IsRequired();
            entity.Property(login => login.Email).HasMaxLength(320);
            entity.HasIndex(login => new { login.Provider, login.Subject }).IsUnique();
            entity.HasOne(login => login.UserAccount)
                .WithMany(user => user.ExternalLogins)
                .HasForeignKey(login => login.UserAccountId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
