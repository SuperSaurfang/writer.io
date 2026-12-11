import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject } from 'rxjs';
import { AiAssistantWorkspaceService } from '@app/core/services/ai-assistant-workspace';
import { AiAssistantWorkspaceServiceImpl } from '@app/core/services/ai-assistant-workspace/ai-assistant-workspace.service';
import { AiService } from '@app/core/services/ai';
import { SideBarToggleService } from '@app/core/services';
import { AiAssistantPanelComponent } from './ai-assistant-panel.component';

describe('AiAssistantPanelComponent', () => {
  let fixture: ComponentFixture<AiAssistantPanelComponent>;
  let workspace: AiAssistantWorkspaceService;
  const aiService = {
    getModels: vi.fn(() =>
      of([{ id: 'llama3.1:latest', provider: 'ollama', displayName: 'llama3.1:latest' }]),
    ),
    chat: vi.fn(() => of({ model: 'llama3.1:latest', message: 'Eine kurze Zusammenfassung.' })),
    summarizeChapter: vi.fn(() =>
      of({ model: 'llama3.1:latest', message: 'Eine ausführliche Kapitelzusammenfassung.' }),
    ),
    summarizeCharacter: vi.fn(() =>
      of({ model: 'llama3.1:latest', message: 'Eine ausführliche Charakterzusammenfassung.' }),
    ),
    summarizeTimeline: vi.fn(() =>
      of({ model: 'llama3.1:latest', message: 'Eine ausführliche Timeline-Zusammenfassung.' }),
    ),
  };
  const sidebar = { setSideBarOpen: vi.fn() };

  beforeEach(async () => {
    aiService.getModels.mockClear();
    aiService.chat.mockClear();
    aiService.summarizeChapter.mockClear();
    aiService.summarizeCharacter.mockClear();
    aiService.summarizeTimeline.mockClear();
    sidebar.setSideBarOpen.mockClear();
    workspace = new AiAssistantWorkspaceServiceImpl();
    workspace.setPanelMode('summarize');
    workspace.setSummaryContext({
      kind: 'chapter',
      projectId: 'project-id',
      chapterId: 'chapter-id',
      title: 'Der Anfang',
    });

    await TestBed.configureTestingModule({
      imports: [AiAssistantPanelComponent],
      providers: [
        { provide: AiAssistantWorkspaceService, useValue: workspace },
        { provide: AiService, useValue: aiService },
        { provide: SideBarToggleService, useValue: sidebar },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AiAssistantPanelComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('loads available models and summarizes the active chapter context', () => {
    expect(aiService.getModels).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.textContent).toContain('Der Anfang');

    (
      fixture.nativeElement.querySelector(
        '.summary-view button[type="button"]',
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    expect(aiService.summarizeChapter).toHaveBeenCalledWith(
      'llama3.1:latest',
      'project-id',
      'chapter-id',
    );
    expect(fixture.nativeElement.textContent).toContain('Eine ausführliche Kapitelzusammenfassung.');
  });

  it('shows the character profile as the selected summary context', () => {
    workspace.setSummaryContext({
      kind: 'character',
      projectId: 'project-id',
      characterId: 'character-id',
      title: 'Mara',
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Charakterprofil');
    expect(fixture.nativeElement.textContent).toContain('Mara');
  });

  it('summarizes the stored character using only project and character IDs', () => {
    workspace.setSummaryContext({
      kind: 'character',
      projectId: 'project-id',
      characterId: 'character-id',
      title: 'Mara',
    });
    fixture.detectChanges();

    (
      fixture.nativeElement.querySelector(
        '.summary-view button[type="button"]',
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    expect(aiService.summarizeCharacter).toHaveBeenCalledWith(
      'llama3.1:latest',
      'project-id',
      'character-id',
    );
    expect(fixture.nativeElement.textContent).toContain('Eine ausführliche Charakterzusammenfassung.');
  });

  it('shows the user message immediately and displays a typing indicator while waiting', () => {
    const response = new Subject<{ model: string; message: string }>();
    aiService.chat.mockReturnValue(response);
    workspace.setPanelMode('chat');
    fixture.detectChanges();

    const textarea = fixture.nativeElement.querySelector(
      '#ai-chat-input',
    ) as HTMLTextAreaElement;
    textarea.value = 'Hallo, wer bist du?';
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    fixture.nativeElement
      .querySelector('.chat-form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Hallo, wer bist du?');
    expect(fixture.nativeElement.textContent).toContain('Die KI antwortet...');
    expect(fixture.nativeElement.querySelector('.model-select')).toBeTruthy();

    response.next({ model: 'llama3.1:latest', message: 'Ich bin dein Schreibassistent.' });
    response.complete();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Ich bin dein Schreibassistent.');
    expect(fixture.nativeElement.textContent).not.toContain('Die KI antwortet...');
  });

  it('sends chat messages with the active timeline context', () => {
    workspace.setSummaryContext({
      kind: 'timeline',
      projectId: 'project-id',
      title: 'Projekt-Timeline',
    });
    workspace.setPanelMode('chat');
    fixture.detectChanges();

    const textarea = fixture.nativeElement.querySelector(
      '#ai-chat-input',
    ) as HTMLTextAreaElement;
    textarea.value = 'Was passiert in der Timeline?';
    textarea.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    fixture.nativeElement
      .querySelector('.chat-form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(aiService.chat).toHaveBeenCalledWith(
      'llama3.1:latest',
      [{ role: 'user', content: 'Was passiert in der Timeline?' }],
      {
        kind: 'timeline',
        projectId: 'project-id',
        title: 'Projekt-Timeline',
      },
    );
    expect(fixture.nativeElement.textContent).toContain('Aktiver Kontext');
  });

  it('summarizes the stored timeline using only the project ID', () => {
    workspace.setSummaryContext({
      kind: 'timeline',
      projectId: 'project-id',
      title: 'Projekt-Timeline',
    });
    fixture.detectChanges();

    (
      fixture.nativeElement.querySelector(
        '.summary-view button[type="button"]',
      ) as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    expect(aiService.summarizeTimeline).toHaveBeenCalledWith(
      'llama3.1:latest',
      'project-id',
    );
    expect(fixture.nativeElement.textContent).toContain('Eine ausführliche Timeline-Zusammenfassung.');
  });
});
