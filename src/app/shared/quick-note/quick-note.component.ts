import { Component, signal, viewChild } from '@angular/core';
import { MatMenu, MatMenuTrigger } from '@angular/material/menu';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { MatIcon } from '@angular/material/icon';
import { MatDivider } from '@angular/material/divider';
import { MatChipListbox, MatChipListboxChange, MatChipOption } from '@angular/material/chips';
import { form, required, FormField } from '@angular/forms/signals';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { CdkTrapFocus } from '@angular/cdk/a11y';

type NoteType = 'idea' | 'research' | 'toDo';

type NoteFormModel = {
  title: string;
  text: string;
  type: NoteType;
  context: string | null; // could be a reference to chapter, character, timelineevent, character relation or world object(place, items) or null
};

@Component({
  selector: 'app-quick-note',
  templateUrl: './quick-note.component.html',
  styleUrls: ['./quick-note.component.scss'],
  imports: [MatMenu, MatMenuTrigger, MatIconButton, MatTooltip, MatIcon, MatDivider, MatButton, MatIconButton, MatChipOption, MatChipListbox, FormField, MatFormField, MatLabel, MatError, MatInput, CdkTrapFocus],
})
export class QuickNoteComponent {
  noteMenuTrigger = viewChild.required(MatMenuTrigger);
  currentContext = signal('currentContext');

  noteTypes = signal<{ label: string; value: NoteType }[]>([
    { label: 'Ideen', value: 'idea' },
    { label: 'Recherche', value: 'research' },
    { label: 'To-Do', value: 'toDo' },
  ]);

  noteFormModel = signal<NoteFormModel>({
    title: '',
    text: '',
    type: 'idea',
    context: this.currentContext(),
  });

  noteForm = form(this.noteFormModel, (schemaPath) => {
    required(schemaPath.title, { message: 'Bitte einen Titel angeben' }), 
    required(schemaPath.type, { message: 'Bitte die Notiz Art auswählen' });
  });

  onContextChange(event: MatChipListboxChange) {
    this.noteFormModel.update((current) => ({
      ...current,
      context: event.value ?? null,
    }));
  }

  onTypeChange(event: MatChipListboxChange): void {
    if (!event.value) {
      event.source._chips.forEach((chip) => {
        if (chip.value === this.noteFormModel().type) {
          chip.select();
        }
      });
      return;
    }

    this.noteFormModel.update((current) => ({
      ...current,
      type: event.value
    }));
  }

  onMenuClose() {
    this.noteMenuTrigger().closeMenu();
    this.noteForm().reset();
    this.noteFormModel.set({
      type: 'idea',
      context: this.currentContext(),
      text: '',
      title: ''
    })
  }

  onSave() {
    console.log(this.noteFormModel());
  }
}
