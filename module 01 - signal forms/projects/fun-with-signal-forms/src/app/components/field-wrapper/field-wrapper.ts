import { Component, computed, contentChild, input } from '@angular/core';
import { FormField, REQUIRED } from '@angular/forms/signals';
import { MIN_WORDS } from '../../validators/min-words';
import { hints } from './hints';

@Component({
  imports: [],
  selector: 'app-field-wrapper',
  styleUrl: './field-wrapper.css',
  templateUrl: './field-wrapper.html',
  host: {
    'class': 'field'
  }
})
export class FieldWrapper<T> {
  readonly label = input.required<string>();
  readonly formField = contentChild.required(FormField<T>);
  readonly fieldState = computed(() => this.formField().state());

  readonly required = computed(() => this.fieldState().required());
  readonly touched = computed(() => this.fieldState().touched());
  readonly invalid = computed(() => this.fieldState().invalid());
  readonly errors = computed(() => this.fieldState().errors());
  readonly hidden = computed(() => this.fieldState().hidden());

  readonly min = computed(() => this.fieldState().min?.());
  readonly max = computed(() => this.fieldState().max?.());

  readonly hints = computed(() => hints(this.fieldState()));


  constructor() {
    // TEMP (diagnosis): disabled constructor-time read
    // const state = this.fieldState();
    // const v = state.metadata(MIN_WORDS);
  }
}
