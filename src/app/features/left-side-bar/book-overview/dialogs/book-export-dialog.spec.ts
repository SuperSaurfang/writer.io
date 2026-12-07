import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSelectHarness } from '@angular/material/select/testing';
import { throwError } from 'rxjs';
import { BookExportsService } from '@app/core/services';
import type { Book } from '@app/core/services';
import { BookExportDialog } from './book-export-dialog';

describe('BookExportDialog', () => {
  const book: Book = {
    id: 'book-id',
    projectId: 'project-id',
    title: 'The Clockwork Garden',
    description: null,
    createdAt: '2026-01-01T10:00:00Z',
    lastEditedAt: '2026-01-01T10:00:00Z',
    chapters: [
      {
        id: 'chapter-1',
        bookId: 'book-id',
        title: 'The Beginning',
        createdAt: '2026-01-01T10:00:00Z',
        lastEditedAt: '2026-01-01T10:00:00Z',
      },
      {
        id: 'chapter-2',
        bookId: 'book-id',
        title: 'The Turning',
        createdAt: '2026-01-02T10:00:00Z',
        lastEditedAt: '2026-01-02T10:00:00Z',
      },
    ],
  };
  let fixture: ComponentFixture<BookExportDialog>;
  let exportBook: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    exportBook = vi.fn().mockReturnValue(throwError(() => new Error('test failure')));
    await TestBed.configureTestingModule({
      imports: [BookExportDialog],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: { projectId: 'project-id', book } },
        { provide: MatDialogRef, useValue: { close: vi.fn() } },
        { provide: BookExportsService, useValue: { export: exportBook } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BookExportDialog);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts with all chapters selected and prevents exporting an empty selection', async () => {
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const select = await loader.getHarness(MatSelectHarness);
    expect(await select.getValueText()).toBe('2 Kapitel ausgewählt');

    await loader
      .getHarness(MatButtonHarness.with({ text: 'Umkehren' }))
      .then((button) => button.click());
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('0 ausgewählt');
    expect(
      await loader
        .getHarness(MatButtonHarness.with({ text: 'Exportieren' }))
        .then((button) => button.isDisabled()),
    ).toBe(true);
    await select.open();
    const unselectedOptions = await select.getOptions();
    expect(await Promise.all(unselectedOptions.map((option) => option.isSelected()))).toEqual([
      false,
      false,
    ]);
    await select.close();

    await loader
      .getHarness(MatButtonHarness.with({ text: 'Alle' }))
      .then((button) => button.click());
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('2 ausgewählt');
    expect(
      await loader
        .getHarness(MatButtonHarness.with({ text: 'Exportieren' }))
        .then((button) => button.isDisabled()),
    ).toBe(false);
    expect(await select.getValueText()).toBe('2 Kapitel ausgewählt');
  });

  it('sends the selected chapter IDs in the book order', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const select = await loader.getHarness(MatSelectHarness);
    await select.open();
    const options = await select.getOptions();
    await options[0].click();
    await select.close();
    await loader
      .getHarness(MatButtonHarness.with({ text: 'Exportieren' }))
      .then((button) => button.click());

    expect(exportBook).toHaveBeenCalledWith(
      'project-id',
      'book-id',
      expect.objectContaining({
        format: 'pdf',
        chapterIds: ['chapter-2'],
        options: {
          titlePage: false,
          includeTableOfContents: true,
          chapterStartOnNewPage: true,
        },
      }),
    );
  });
});
