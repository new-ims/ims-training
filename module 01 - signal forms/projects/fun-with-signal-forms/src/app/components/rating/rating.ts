import { Component, computed, input, model, signal } from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';

@Component({
  imports: [],
  selector: 'app-rating',
  styleUrl: './rating.css',
  templateUrl: './rating.html',
})
export class Rating implements FormValueControl<number> {
  // Implement the required methods for ControlValueAccessor here
  readonly value = model(1);
  readonly max = input<number | undefined>(undefined);


  readonly effectiveMax = computed(() => this.max() ?? 5);
  readonly stars = computed(() => Array.from({ length: this.effectiveMax() }, (_, i) => i + 1));
}
