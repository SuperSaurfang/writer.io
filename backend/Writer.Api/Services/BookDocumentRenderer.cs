using System.Text.RegularExpressions;
using System.Xml;
using System.Xml.Linq;
using DocumentFormat.OpenXml;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;
using Markdig;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using WordDocument = DocumentFormat.OpenXml.Wordprocessing.Document;
using WordParagraph = DocumentFormat.OpenXml.Wordprocessing.Paragraph;
using WordRun = DocumentFormat.OpenXml.Wordprocessing.Run;
using WordText = DocumentFormat.OpenXml.Wordprocessing.Text;

namespace Writer.Api.Services;

internal static class BookDocumentRenderer
{
    internal static readonly MarkdownPipeline MarkdownPipeline = new MarkdownPipelineBuilder()
        .UseAdvancedExtensions()
        .DisableHtml()
        .Build();

    internal static byte[] CreatePdf(
        string title,
        IReadOnlyList<ExportChapter> chapters,
        Contracts.BookExportOptions options)
    {
        var renderedChapters = chapters
            .Select(chapter => new RenderedChapter(
                chapter.Title,
                ParseChapterContent(chapter)))
            .ToArray();
        using var output = new MemoryStream();

        QuestPDF.Fluent.Document.Create(document =>
        {
            document.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(2.2f, Unit.Centimetre);
                page.DefaultTextStyle(style => style.FontFamily("Lato").FontSize(11));
                page.Header()
                    .PaddingBottom(8)
                    .BorderBottom(1)
                    .BorderColor(Colors.Grey.Lighten2)
                    .Text(title)
                    .FontSize(9)
                    .FontColor(Colors.Grey.Darken1);
                page.Content().Column(column =>
                {
                    column.Spacing(8);
                    if (options.TitlePage)
                    {
                        column.Item()
                            .PaddingTop(120)
                            .Text(title)
                            .FontSize(30)
                            .Bold();
                        column.Item().Text(DateTimeOffset.UtcNow.ToString("yyyy-MM-dd"))
                            .FontSize(11)
                            .FontColor(Colors.Grey.Darken1);
                        column.Item().PageBreak();
                    }

                    if (options.IncludeTableOfContents)
                    {
                        column.Item().Text("Inhaltsverzeichnis").FontSize(20).Bold();
                        foreach (var chapter in renderedChapters)
                        {
                            column.Item().PaddingLeft(8).Text(chapter.Title);
                        }

                        column.Item().PageBreak();
                    }

                    for (var index = 0; index < renderedChapters.Length; index++)
                    {
                        var chapter = renderedChapters[index];
                        if (options.ChapterStartOnNewPage && index > 0)
                        {
                            column.Item().PageBreak();
                        }

                        column.Item()
                            .PaddingBottom(8)
                            .Text(chapter.Title)
                            .FontSize(20)
                            .Bold();
                        foreach (var block in chapter.Blocks)
                        {
                            AddPdfBlock(column, block);
                        }
                    }
                });
                page.Footer()
                    .AlignCenter()
                    .Text(text =>
                    {
                        text.Span("Seite ");
                        text.CurrentPageNumber();
                    });
            });
        }).GeneratePdf(output);

        return output.ToArray();
    }

    internal static byte[] CreateDocx(
        string title,
        IReadOnlyList<ExportChapter> chapters,
        Contracts.BookExportOptions options)
    {
        using var output = new MemoryStream();
        using (var document = WordprocessingDocument.Create(
                   output,
                   WordprocessingDocumentType.Document,
                   true))
        {
            var mainPart = document.AddMainDocumentPart();
            var body = new Body();
            mainPart.Document = new WordDocument(body);

            if (options.TitlePage)
            {
                body.Append(CreateWordParagraph(title, "Title"));
                body.Append(CreateWordParagraph(DateTimeOffset.UtcNow.ToString("yyyy-MM-dd"), null));
                body.Append(new WordParagraph(new WordRun(new Break { Type = BreakValues.Page })));
            }

            if (options.IncludeTableOfContents)
            {
                body.Append(CreateWordParagraph("Inhaltsverzeichnis", "Heading1"));
                body.Append(CreateTocField());
                body.Append(new WordParagraph(new WordRun(new Break { Type = BreakValues.Page })));
            }

            for (var chapterIndex = 0; chapterIndex < chapters.Count; chapterIndex++)
            {
                var chapter = chapters[chapterIndex];
                var heading = CreateWordParagraph(chapter.Title, "Heading1");
                if (options.ChapterStartOnNewPage && chapterIndex > 0)
                {
                    heading.ParagraphProperties ??= new ParagraphProperties();
                    heading.ParagraphProperties.Append(new PageBreakBefore());
                }

                body.Append(heading);
                foreach (var block in ParseChapterContent(chapter))
                {
                    body.Append(CreateWordParagraph(block));
                }
            }

            AddPageNumberFooter(mainPart, body);
            var settingsPart = mainPart.AddNewPart<DocumentSettingsPart>();
            settingsPart.Settings = new Settings(new UpdateFieldsOnOpen { Val = true });
            mainPart.Document.Save();
        }

        return output.ToArray();
    }

    private static IReadOnlyList<ExportBlock> ParseChapterContent(ExportChapter chapter)
    {
        var blocks = MarkdownContentParser.Parse(chapter.MarkdownContent);
        if (blocks.Count == 0 || blocks[0].Kind != ExportBlockKind.Heading)
        {
            return blocks;
        }

        var headingText = string.Concat(blocks[0].Runs.Select(run => run.Text)).Trim();
        return string.Equals(headingText, chapter.Title.Trim(), StringComparison.OrdinalIgnoreCase)
            ? blocks.Skip(1).ToArray()
            : blocks;
    }

    private static void AddPdfBlock(ColumnDescriptor column, ExportBlock block)
    {
        if (block.Kind == ExportBlockKind.HorizontalRule)
        {
            column.Item().PaddingVertical(4).LineHorizontal(1);
            return;
        }

        var item = column.Item();
        if (block.Kind == ExportBlockKind.ListItem)
        {
            item.PaddingLeft(12).Text(text =>
            {
                text.Span(block.IsOrdered ? $"{block.ListIndex}. " : "• ");
                AddPdfRuns(text, block.Runs);
            });
            return;
        }

        if (block.Kind == ExportBlockKind.Heading)
        {
            item.PaddingTop(6).Text(text =>
                AddPdfRuns(text, block.Runs, block.Level == 0 ? 17 : 14, forceBold: true));
            return;
        }

        if (block.Kind == ExportBlockKind.Quote)
        {
            item.PaddingLeft(16).Text(text => AddPdfRuns(text, block.Runs));
            return;
        }

        if (block.Kind == ExportBlockKind.Code)
        {
            item.Text(string.Concat(block.Runs.Select(run => run.Text)))
                .FontSize(9);
            return;
        }

        item.Text(text => AddPdfRuns(text, block.Runs));
    }

    private static void AddPdfRuns(
        TextDescriptor text,
        IReadOnlyList<ExportRun> runs,
        float? fontSize = null,
        bool forceBold = false)
    {
        foreach (var run in runs)
        {
            var span = text.Span(run.Text);
            if (run.Bold || forceBold)
            {
                span.Bold();
            }

            if (run.Italic)
            {
                span.Italic();
            }

            if (fontSize is not null)
            {
                span.FontSize(fontSize.Value);
            }
        }
    }

    private static WordParagraph CreateWordParagraph(ExportBlock block)
    {
        var paragraph = new WordParagraph();
        if (block.Kind == ExportBlockKind.Heading)
        {
            paragraph.ParagraphProperties = new ParagraphProperties(
                new ParagraphStyleId { Val = $"Heading{Math.Clamp(block.Level + 1, 2, 6)}" });
        }
        else if (block.Kind == ExportBlockKind.Quote)
        {
            paragraph.ParagraphProperties = new ParagraphProperties(
                new ParagraphStyleId { Val = "Quote" });
        }
        else if (block.Kind == ExportBlockKind.ListItem)
        {
            paragraph.ParagraphProperties = new ParagraphProperties(
                new ParagraphStyleId { Val = "ListParagraph" },
                new Indentation { Left = "360" });
            paragraph.Append(new WordRun(new WordText(block.IsOrdered ? $"{block.ListIndex}. " : "• ")));
        }
        else if (block.Kind == ExportBlockKind.Code)
        {
            paragraph.ParagraphProperties = new ParagraphProperties(
                new ParagraphStyleId { Val = "NoSpacing" });
        }
        else if (block.Kind == ExportBlockKind.HorizontalRule)
        {
            paragraph.Append(new WordRun(new WordText("____________________________")));
            return paragraph;
        }

        foreach (var run in block.Runs)
        {
            paragraph.Append(CreateWordRun(run));
        }

        return paragraph;
    }

    private static WordParagraph CreateWordParagraph(string text, string? styleId)
    {
        var paragraph = new WordParagraph();
        if (styleId is not null)
        {
            paragraph.ParagraphProperties = new ParagraphProperties(
                new ParagraphStyleId { Val = styleId });
        }

        paragraph.Append(new WordRun(new WordText(text)));
        return paragraph;
    }

    private static WordRun CreateWordRun(ExportRun content)
    {
        var run = new WordRun();
        var properties = new RunProperties();
        if (content.Bold)
        {
            properties.Append(new Bold());
        }

        if (content.Italic)
        {
            properties.Append(new Italic());
        }

        if (content.Code)
        {
            properties.Append(new RunFonts { Ascii = "Consolas", HighAnsi = "Consolas" });
        }

        if (properties.ChildElements.Count > 0)
        {
            run.Append(properties);
        }

        var lines = content.Text.Replace("\r\n", "\n", StringComparison.Ordinal)
            .Replace('\r', '\n')
            .Split('\n');
        for (var index = 0; index < lines.Length; index++)
        {
            if (index > 0)
            {
                run.Append(new Break());
            }

            if (lines[index].Length > 0)
            {
                run.Append(new WordText(lines[index]) { Space = SpaceProcessingModeValues.Preserve });
            }
        }

        return run;
    }

    private static WordParagraph CreateTocField()
    {
        var paragraph = new WordParagraph();
        paragraph.Append(new WordRun(new FieldChar { FieldCharType = FieldCharValues.Begin }));
        paragraph.Append(new WordRun(new FieldCode(" TOC \\o \"1-1\" \\h \\z \\u ")
        {
            Space = SpaceProcessingModeValues.Preserve,
        }));
        paragraph.Append(new WordRun(new FieldChar { FieldCharType = FieldCharValues.Separate }));
        paragraph.Append(new WordRun(new WordText("Inhaltsverzeichnis wird in Word aktualisiert.")));
        paragraph.Append(new WordRun(new FieldChar { FieldCharType = FieldCharValues.End }));
        return paragraph;
    }

    private static void AddPageNumberFooter(MainDocumentPart mainPart, Body body)
    {
        var footerPart = mainPart.AddNewPart<FooterPart>();
        footerPart.Footer = new Footer(new WordParagraph(
            new ParagraphProperties(new Justification { Val = JustificationValues.Center }),
            new WordRun(new WordText("Seite ")),
            new WordRun(new FieldChar { FieldCharType = FieldCharValues.Begin }),
            new WordRun(new FieldCode(" PAGE ")),
            new WordRun(new FieldChar { FieldCharType = FieldCharValues.Separate }),
            new WordRun(new WordText("1")),
            new WordRun(new FieldChar { FieldCharType = FieldCharValues.End })));
        footerPart.Footer.Save();

        var sectionProperties = new SectionProperties(
            new FooterReference
            {
                Type = HeaderFooterValues.Default,
                Id = mainPart.GetIdOfPart(footerPart),
            });
        body.Append(sectionProperties);
    }
}

internal static class MarkdownContentParser
{
    internal static IReadOnlyList<ExportBlock> Parse(string markdown)
    {
        var html = Markdown.ToHtml(markdown, BookDocumentRenderer.MarkdownPipeline);
        try
        {
            var document = XDocument.Parse($"<root>{html}</root>");
            var blocks = new List<ExportBlock>();
            ParseElements(document.Root!.Elements(), blocks);
            return blocks;
        }
        catch (XmlException)
        {
            return [new ExportBlock(ExportBlockKind.Paragraph, [new ExportRun(markdown)])];
        }
    }

    private static void ParseElements(IEnumerable<XElement> elements, List<ExportBlock> blocks)
    {
        foreach (var element in elements)
        {
            var name = element.Name.LocalName;
            if (name.Length == 2 && name[0] == 'h' && char.IsDigit(name[1]))
            {
                blocks.Add(new ExportBlock(
                    ExportBlockKind.Heading,
                    ReadRuns(element),
                    name[1] - '1'));
            }
            else if (name == "p")
            {
                blocks.Add(new ExportBlock(ExportBlockKind.Paragraph, ReadRuns(element)));
            }
            else if (name == "blockquote")
            {
                foreach (var child in element.Elements())
                {
                    var runs = ReadRuns(child);
                    if (runs.Count > 0)
                    {
                        blocks.Add(new ExportBlock(ExportBlockKind.Quote, runs));
                    }
                }
            }
            else if (name is "ul" or "ol")
            {
                var listIndex = 0;
                foreach (var item in element.Elements("li"))
                {
                    listIndex++;
                    blocks.Add(new ExportBlock(
                        ExportBlockKind.ListItem,
                        ReadRuns(item),
                        IsOrdered: name == "ol",
                        ListIndex: listIndex));
                }
            }
            else if (name is "pre" or "code")
            {
                blocks.Add(new ExportBlock(ExportBlockKind.Code, ReadRuns(element)));
            }
            else if (name == "hr")
            {
                blocks.Add(new ExportBlock(ExportBlockKind.HorizontalRule, []));
            }
            else if (name == "table")
            {
                foreach (var row in element.Descendants().Where(node => node.Name.LocalName == "tr"))
                {
                    var cells = row.Elements()
                        .Where(cell => cell.Name.LocalName is "th" or "td")
                        .Select(cell => string.Concat(ReadRuns(cell).Select(run => run.Text)));
                    blocks.Add(new ExportBlock(
                        ExportBlockKind.Paragraph,
                        [new ExportRun(string.Join("  |  ", cells), Bold: row.Elements().Any(cell => cell.Name.LocalName == "th"))]));
                }
            }
            else
            {
                ParseElements(element.Elements(), blocks);
            }
        }
    }

    private static IReadOnlyList<ExportRun> ReadRuns(XElement element)
    {
        var runs = new List<ExportRun>();
        ReadRuns(element, runs, false, false, false);
        return runs;
    }

    private static void ReadRuns(
        XNode node,
        List<ExportRun> runs,
        bool bold,
        bool italic,
        bool code)
    {
        if (node is XText text)
        {
            AddText(runs, text.Value, bold, italic, code);
            return;
        }

        if (node is not XElement element)
        {
            return;
        }

        var name = element.Name.LocalName;
        if (name == "br")
        {
            AddText(runs, "\n", bold, italic, code);
            return;
        }

        if (name == "img")
        {
            var alt = element.Attribute("alt")?.Value;
            AddText(runs, string.IsNullOrWhiteSpace(alt) ? "[Bild]" : $"[Bild: {alt}]", bold, italic, code);
            return;
        }

        var nextBold = bold || name is "strong" or "b";
        var nextItalic = italic || name is "em" or "i";
        var nextCode = code || name is "code" or "pre";
        foreach (var child in element.Nodes())
        {
            ReadRuns(child, runs, nextBold, nextItalic, nextCode);
        }

        if (name == "a")
        {
            var url = element.Attribute("href")?.Value;
            if (!string.IsNullOrWhiteSpace(url))
            {
                AddText(runs, $" ({url})", bold, italic, code);
            }
        }
    }

    private static void AddText(
        List<ExportRun> runs,
        string value,
        bool bold,
        bool italic,
        bool code)
    {
        var normalized = code
            ? value.Replace("\r\n", "\n", StringComparison.Ordinal).Replace('\r', '\n')
            : value == "\n"
                ? value
                : Regex.Replace(value, @"[ \t\r\n]+", " ");
        if (normalized.Length == 0)
        {
            return;
        }

        if (runs.Count > 0 &&
            runs[^1].Bold == bold &&
            runs[^1].Italic == italic &&
            runs[^1].Code == code)
        {
            runs[^1] = runs[^1] with { Text = runs[^1].Text + normalized };
        }
        else
        {
            runs.Add(new ExportRun(normalized, bold, italic, code));
        }
    }
}

internal enum ExportBlockKind
{
    Paragraph,
    Heading,
    Quote,
    ListItem,
    Code,
    HorizontalRule,
}

internal sealed record ExportRun(string Text, bool Bold = false, bool Italic = false, bool Code = false);

internal sealed record ExportBlock(
    ExportBlockKind Kind,
    IReadOnlyList<ExportRun> Runs,
    int Level = 0,
    bool IsOrdered = false,
    int ListIndex = 0);

internal sealed record RenderedChapter(string Title, IReadOnlyList<ExportBlock> Blocks);
