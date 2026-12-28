import { Component, input, model, OnInit } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatTooltip } from '@angular/material/tooltip';

export type LanguageOption  = {
  readonly code: string;
  readonly label: string;
};

const DEFAULT_LANGUAGES: readonly LanguageOption [] = [
  { code: 'de-DE', label: 'Deutsch' },
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'fr-FR', label: 'Français' },
  { code: 'es-ES', label: 'Español' },
  { code: 'it-IT', label: 'Italiano' },
  { code: 'nl-NL', label: 'Nederlands' },
];

@Component({
  selector: 'app-language-selector',
  templateUrl: './language-selector.component.html',
  styleUrls: ['./language-selector.component.scss'],
  imports: [MatIcon, MatMenuTrigger, MatButton, MatMenu, MatMenuItem, MatTooltip]
})
export class LanguageSelectorComponent {
  readonly language = model.required<LanguageOption >();
  readonly languages = input<readonly LanguageOption[]>(DEFAULT_LANGUAGES);
  readonly tooltip = input('Kapitelsprache wechseln');
}
