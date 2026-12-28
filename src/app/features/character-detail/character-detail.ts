import { Component, effect, inject, linkedSignal } from '@angular/core';
import { MatMiniFabButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { form, FormField } from '@angular/forms/signals';
import { ProjectContextService } from '@app/core/services';
import { DetailSectionComponent, FloatingActionGroupComponent } from '@app/shared';
import { Character, CharacterCustomField, CharacterCustomFieldType, CustomFieldFormValue } from '@app/core/models';
import { MatDivider } from '@angular/material/divider';
import { CharacterCustomFieldsComponent } from './character-custom-fields/character-custom-fields.component';
import { MatTooltip } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { CreateCustomFieldDialog, CreateCustomFieldDialogResult } from '@app/dialogs';

interface CharacterFormModel {
  firstName: string;
  lastName: string;
  nickname: string;
  age: number | null;
  gender: string;
  appearance: string;
  role: string;
  summary: string;
  motivation: string;
  goals: string;
  dreams: string;
  biography: string;
  customFieldValues: Record<string, CustomFieldFormValue>;
}

function toFormModel(character: Character | null): CharacterFormModel {
  return {
    firstName: character?.firstName ?? '',
    lastName: character?.lastName ?? '',
    nickname: character?.nickname ?? '',
    age: character?.age ?? null,
    gender: character?.gender ?? '',
    appearance: character?.appearance ?? '',
    role: character?.role ?? '',
    summary: character?.summary ?? '',
    motivation: character?.motivation ?? '',
    goals: character?.goals ?? '',
    dreams: character?.dreams ?? '',
    biography: character?.biography ?? '',
    customFieldValues: toCustomFieldValue(character?.customFields.fields),
  };
}

function initialCustomFieldValue(type: CharacterCustomFieldType): CustomFieldFormValue {
  switch (type) {
    case 'text':
    case 'multilineText':
    case 'date':
    case 'number':
      return null;
    case 'boolean':
      return false;
    case 'select':
    case 'multiSelect':
      return [];
  }
}

function toCustomFieldValue(fields: readonly CharacterCustomField[] = []): Record<string, CustomFieldFormValue> {
  const values: Record<string, CustomFieldFormValue> = {};

  fields.forEach((field) => {
    if (field.type === 'date' && typeof field.value === 'string' && field.value) {
      values[field.key] = new Date(field.value);
    } else if (field.type === 'multiSelect' && Array.isArray(field.value)) {
      values[field.key] = [...field.value];
    } else {
      values[field.key] = field.value;
    }
  });

  return values;
}

@Component({
  selector: 'app-character-detail',
  imports: [FormField, MatFormField, MatIcon, MatInput, MatLabel, MatDivider, DetailSectionComponent, CharacterCustomFieldsComponent, MatMiniFabButton, MatTooltip, FloatingActionGroupComponent],
  templateUrl: './character-detail.html',
  styleUrl: './character-detail.scss',
})
export class CharacterDetail {
  private ctx = inject(ProjectContextService);
  private dialog = inject(MatDialog);

  public character = this.ctx.character.current;
  public relations = this.ctx.character.relation.list;

  private characterFormModel = linkedSignal(() => toFormModel(this.character()));

  public characterForm = form(this.characterFormModel);

  constructor() {
    effect(() => {
      this.character(); // Abhängigkeit tracken
      this.characterForm().reset();
    });
  }


  openCreateCustomFieldDialog() {
    this.dialog.open<CreateCustomFieldDialog, unknown, CreateCustomFieldDialogResult>(CreateCustomFieldDialog)
      .afterClosed()
      .subscribe((customField) => {
        if(!customField) return;

        const lastField = this.character()?.customFields.fields.at(-1);
        this.ctx.character.addCustomField({
          key: crypto.randomUUID(),
          description: customField.description,
          label: customField.label,
          options: customField.options,
          type: customField.type,
          order: lastField?.order !== undefined ? lastField.order + 1 : 0,
          value: initialCustomFieldValue(customField.type)
        });
      })
  }
}
