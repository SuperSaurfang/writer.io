import { Component, inject, signal } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatOption } from '@angular/material/core';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatSelect } from '@angular/material/select';
import type { MatSelectChange } from '@angular/material/select';
import {
  FormField,
  form,
  type FieldState,
  maxLength,
  pattern,
  required,
  submit,
} from '@angular/forms/signals';
import type {
  Character,
  CharacterRelation,
  CharacterRelationStatus,
} from '@app/core/models';
import { DialogActions } from '@app/shared';

interface CharacterRelationDraft {
  relatedCharacterId: string;
  label: string;
  reverseLabel: string;
  description: string;
  status: CharacterRelationStatus;
}

export interface CharacterRelationDialogData {
  currentCharacter: Character;
  characters: readonly Character[];
  relation?: CharacterRelation;
}

export interface CharacterRelationDialogResult {
  relatedCharacterId: string;
  label: string;
  reverseLabel: string | null;
  description: string | null;
  status: CharacterRelationStatus;
}

@Component({
  selector: 'app-character-relation-dialog',
  imports: [
    DialogActions,
    FormField,
    MatDialogContent,
    MatDialogTitle,
    MatError,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    MatOption,
    MatSelect,
  ],
  templateUrl: './upsert-character-relation-dialog.html',
})
export class UpsertCharacterRelationDialog {
  protected readonly data = inject<CharacterRelationDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(
    MatDialogRef<UpsertCharacterRelationDialog, CharacterRelationDialogResult>,
  );
  private readonly formModel = signal<CharacterRelationDraft>(createInitialDraft(this.data));

  protected readonly statusOptions = RELATION_STATUS_OPTIONS;
  protected readonly relationForm = form(this.formModel, (path) => {
    required(path.relatedCharacterId, { message: 'Bitte wähle einen Charakter aus.' });
    required(path.label, { message: 'Bitte gib eine Bezeichnung ein.' });
    pattern(path.label, /\S/, { message: 'Die Bezeichnung darf nicht leer sein.' });
    maxLength(path.label, 200, {
      message: 'Die Bezeichnung darf höchstens 200 Zeichen lang sein.',
    });
    maxLength(path.reverseLabel, 200, {
      message: 'Die Gegenbezeichnung darf höchstens 200 Zeichen lang sein.',
    });
    maxLength(path.description, 4000, {
      message: 'Die Beschreibung darf höchstens 4000 Zeichen lang sein.',
    });
  });

  protected firstError<T>(field: FieldState<T>): string | null {
    return field.errors()[0]?.message ?? null;
  }

  protected setRelatedCharacter(event: MatSelectChange): void {
    if (
      typeof event.value !== 'string' ||
      !this.data.characters.some((character) => character.id === event.value)
    ) {
      return;
    }

    this.formModel.update((draft) => ({ ...draft, relatedCharacterId: event.value }));
  }

  protected setStatus(event: MatSelectChange): void {
    if (!isCharacterRelationStatus(event.value)) {
      return;
    }

    this.formModel.update((draft) => ({ ...draft, status: event.value }));
  }

  protected characterDisplayName(character: Character): string {
    return [character.firstName, character.lastName].filter(Boolean).join(' ');
  }

  protected relationDirection(): string {
    const source = this.data.relation
      ? findCharacter(this.data.characters, this.data.relation.sourceCharacterId)
      : this.data.currentCharacter;
    const target = this.data.relation
      ? findCharacter(this.data.characters, this.data.relation.targetCharacterId)
      : this.data.characters.find(
          (character) => character.id === this.formModel().relatedCharacterId,
        );

    if (!source || !target) {
      return '';
    }

    return `${this.characterDisplayName(source)} → ${this.characterDisplayName(target)}`;
  }

  protected save(event: SubmitEvent): void {
    event.preventDefault();
    void submit(this.relationForm, {
      action: async () => {
        const draft = this.formModel();
        this.dialogRef.close({
          relatedCharacterId: draft.relatedCharacterId,
          label: draft.label.trim(),
          reverseLabel: draft.reverseLabel.trim() || null,
          description: draft.description.trim() || null,
          status: draft.status,
        });
      },
      onInvalid: () => {
        this.relationForm().markAsTouched();
        this.relationForm().focusBoundControl();
      },
    });
  }

  protected cancel(): void {
    this.dialogRef.close();
  }
}

const RELATION_STATUS_OPTIONS: readonly {
  value: CharacterRelationStatus;
  label: string;
}[] = [
  { value: 'planned', label: 'Geplant' },
  { value: 'active', label: 'Aktiv' },
  { value: 'ended', label: 'Beendet' },
];

function createInitialDraft(data: CharacterRelationDialogData): CharacterRelationDraft {
  const { currentCharacter, relation } = data;
  return {
    relatedCharacterId: relation
      ? relation.sourceCharacterId === currentCharacter.id
        ? relation.targetCharacterId
        : relation.sourceCharacterId
      : '',
    label: relation?.label ?? '',
    reverseLabel: relation?.reverseLabel ?? '',
    description: relation?.description ?? '',
    status: relation?.status ?? 'planned',
  };
}

function findCharacter(characters: readonly Character[], characterId: string): Character | null {
  return characters.find((character) => character.id === characterId) ?? null;
}

function isCharacterRelationStatus(value: unknown): value is CharacterRelationStatus {
  return RELATION_STATUS_OPTIONS.some((option) => option.value === value);
}
