import { Directive, input, model, ModelSignal } from '@angular/core';
import { FormUiControl, FormValueControl, ValidationError, WithOptionalFieldTree } from '@angular/forms/signals';

@Directive()
export class BaseField<TValue> implements FormUiControl<TValue> {
  readonly label = input.required<string>();
  readonly hint = input<string | null>();
  readonly placeholder = input<string | null>();

  readonly disabled = input(false);
  readonly touched = model(false);
  readonly errors = input<readonly WithOptionalFieldTree<ValidationError>[]>([]);

}

@Directive()
export abstract class BaseValueControl<T> extends BaseField<T> implements FormValueControl<T> {
  abstract readonly value: ModelSignal<T>;
}
