import { Component, computed, contentChild, input } from '@angular/core';
import { FormField, REQUIRED } from '@angular/forms/signals';
import { MIN_WORDS } from '../../validators/min-words';
import { COPYABLE, LABEL } from '../../validators/copyable';
import { hints } from './hints';

@Component({
  imports: [],
  selector: 'app-field-wrapper',
  styleUrl: './field-wrapper.css',
  templateUrl: './field-wrapper.html',
  host: {
    class: 'field',
  },
})
export class FieldWrapper<T> {
  readonly label = input<string>('');
  readonly formField = contentChild.required(FormField<T>);
  readonly fieldState = computed(() => this.formField().state());

  readonly labelFromMetadata = computed(() => this.fieldState().metadata(LABEL)?.() ?? '');

  readonly labelToDisplay = computed(() => this.label() || this.labelFromMetadata());

  readonly required = computed(() => this.fieldState().required());
  readonly touched = computed(() => this.fieldState().touched());
  readonly invalid = computed(() => this.fieldState().invalid());
  readonly errors = computed(() => this.fieldState().errors());
  readonly hidden = computed(() => this.fieldState().hidden());

  readonly min = computed(() => this.fieldState().min?.());
  readonly max = computed(() => this.fieldState().max?.());

  readonly hints = computed(() => hints(this.fieldState()));
  readonly copyable = computed(() => this.fieldState().metadata(COPYABLE)?.() ?? false);

  copyToClipboard() {
    const value = this.fieldState().value()?.toString() ?? '';
    navigator.clipboard.writeText(value);
  }
}
