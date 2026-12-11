using Microsoft.EntityFrameworkCore;
using Writer.Api.Models;

namespace Writer.Api.Data;

internal sealed class WriterDbContext(DbContextOptions<WriterDbContext> options) : DbContext(options)
{
    public DbSet<UserAccount> UserAccounts => Set<UserAccount>();

    public DbSet<ExternalLogin> ExternalLogins => Set<ExternalLogin>();

    public DbSet<Project> Projects => Set<Project>();

    public DbSet<Book> Books => Set<Book>();

    public DbSet<Chapter> Chapters => Set<Chapter>();

    public DbSet<Character> Characters => Set<Character>();

    public DbSet<CharacterRelation> CharacterRelations => Set<CharacterRelation>();

    public DbSet<TimelineEvent> TimelineEvents => Set<TimelineEvent>();

    public DbSet<TimelineEventCharacter> TimelineEventCharacters => Set<TimelineEventCharacter>();

    public DbSet<TimelineEventChapter> TimelineEventChapters => Set<TimelineEventChapter>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<UserAccount>(entity =>
        {
            entity.HasKey(user => user.Id);
            entity.Property(user => user.Email).HasMaxLength(320);
            entity.Property(user => user.DisplayName).HasMaxLength(200);
            entity.HasOne(user => user.LastOpenedProject)
                .WithMany()
                .HasForeignKey(user => user.LastOpenedProjectId)
                .OnDelete(DeleteBehavior.SetNull);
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

        modelBuilder.Entity<Project>(entity =>
        {
            entity.HasKey(project => project.Id);
            entity.Property(project => project.Name).HasMaxLength(200).IsRequired();
            entity.Property(project => project.Description).HasMaxLength(4000);
            entity.Property(project => project.Genre).HasMaxLength(100);
            entity.HasIndex(project => new { project.UserAccountId, project.LastEditedAt });
            entity.HasOne(project => project.UserAccount)
                .WithMany(user => user.Projects)
                .HasForeignKey(project => project.UserAccountId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Book>(entity =>
        {
            entity.HasKey(book => book.Id);
            entity.Property(book => book.Title).HasMaxLength(200).IsRequired();
            entity.Property(book => book.Description).HasMaxLength(4000);
            entity.HasIndex(book => new { book.ProjectId, book.CreatedAt });
            entity.HasOne(book => book.Project)
                .WithMany(project => project.Books)
                .HasForeignKey(book => book.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Chapter>(entity =>
        {
            entity.HasKey(chapter => chapter.Id);
            entity.Property(chapter => chapter.Title).HasMaxLength(200).IsRequired();
            entity.Property(chapter => chapter.MarkdownContent).IsRequired();
            entity.HasIndex(chapter => new { chapter.BookId, chapter.SortOrder });
            entity.HasOne(chapter => chapter.Book)
                .WithMany(book => book.Chapters)
                .HasForeignKey(chapter => chapter.BookId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Character>(entity =>
        {
            entity.HasKey(character => character.Id);
            entity.HasAlternateKey(character => new { character.Id, character.ProjectId });
            entity.Property(character => character.FirstName).HasMaxLength(100).IsRequired();
            entity.Property(character => character.LastName).HasMaxLength(100);
            entity.Property(character => character.Nickname).HasMaxLength(100);
            entity.Property(character => character.Gender).HasMaxLength(100);
            entity.Property(character => character.Appearance).HasMaxLength(4000);
            entity.Property(character => character.Role).HasMaxLength(200);
            entity.Property(character => character.Summary).HasMaxLength(4000);
            entity.Property(character => character.Motivation).HasMaxLength(4000);
            entity.Property(character => character.Goals).HasMaxLength(4000);
            entity.Property(character => character.Dreams).HasMaxLength(4000);
            entity.Property(character => character.Biography).HasMaxLength(4000);
            entity.Property(character => character.CustomFieldsJson)
                .HasColumnType("jsonb")
                .IsRequired();
            entity.HasIndex(character => new
            {
                character.ProjectId,
                character.LastName,
                character.FirstName,
            });
            entity.HasOne(character => character.Project)
                .WithMany(project => project.Characters)
                .HasForeignKey(character => character.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<CharacterRelation>(entity =>
        {
            entity.HasKey(relation => relation.Id);
            entity.Property(relation => relation.Label).HasMaxLength(200).IsRequired();
            entity.Property(relation => relation.ReverseLabel).HasMaxLength(200);
            entity.Property(relation => relation.Description).HasMaxLength(4000);
            entity.Property(relation => relation.Status)
                .HasConversion<string>()
                .HasMaxLength(20)
                .IsRequired();
            entity.HasIndex(relation => new
                {
                    relation.ProjectId,
                    relation.FirstCharacterId,
                    relation.SecondCharacterId,
                })
                .IsUnique()
                .HasDatabaseName(
                    "IX_CharacterRelations_ProjectId_FirstCharacterId_SecondCharacterId");
            entity.ToTable(table => table.HasCheckConstraint(
                "CK_CharacterRelations_SourceIsParticipant",
                "\"SourceCharacterId\" = \"FirstCharacterId\" OR " +
                "\"SourceCharacterId\" = \"SecondCharacterId\""));
            entity.HasOne(relation => relation.Project)
                .WithMany()
                .HasForeignKey(relation => relation.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne<Character>()
                .WithMany()
                .HasForeignKey(relation => new { relation.FirstCharacterId, relation.ProjectId })
                .HasPrincipalKey(character => new { character.Id, character.ProjectId })
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne<Character>()
                .WithMany()
                .HasForeignKey(relation => new { relation.SecondCharacterId, relation.ProjectId })
                .HasPrincipalKey(character => new { character.Id, character.ProjectId })
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<TimelineEvent>(entity =>
        {
            entity.HasKey(timelineEvent => timelineEvent.Id);
            entity.Property(timelineEvent => timelineEvent.Title).HasMaxLength(200).IsRequired();
            entity.Property(timelineEvent => timelineEvent.Description).HasMaxLength(4000);
            entity.Property(timelineEvent => timelineEvent.StoryTimeLabel)
                .HasMaxLength(200)
                .IsRequired();
            entity.Property(timelineEvent => timelineEvent.StoryPosition)
                .HasConversion<string>()
                .HasMaxLength(20)
                .IsRequired();
            entity.HasIndex(timelineEvent => new
            {
                timelineEvent.ProjectId,
                timelineEvent.StoryPosition,
                timelineEvent.SortOrder,
            });
            entity.HasOne(timelineEvent => timelineEvent.Project)
                .WithMany(project => project.TimelineEvents)
                .HasForeignKey(timelineEvent => timelineEvent.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<TimelineEventCharacter>(entity =>
        {
            entity.HasKey(link => new { link.TimelineEventId, link.CharacterId });
            entity.HasIndex(link => link.CharacterId);
            entity.HasOne(link => link.TimelineEvent)
                .WithMany(timelineEvent => timelineEvent.CharacterLinks)
                .HasForeignKey(link => link.TimelineEventId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(link => link.Character)
                .WithMany()
                .HasForeignKey(link => link.CharacterId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<TimelineEventChapter>(entity =>
        {
            entity.HasKey(link => new { link.TimelineEventId, link.ChapterId });
            entity.HasIndex(link => link.ChapterId);
            entity.HasOne(link => link.TimelineEvent)
                .WithMany(timelineEvent => timelineEvent.ChapterLinks)
                .HasForeignKey(link => link.TimelineEventId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(link => link.Chapter)
                .WithMany()
                .HasForeignKey(link => link.ChapterId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
