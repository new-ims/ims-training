import { FieldState } from "@angular/forms/signals";
import { MIN_WORDS } from "../../validators/min-words";

export function minMaxHint(min?: number, max?: number) {
  if (min !== undefined && max !== undefined) {
    return `Value must be between ${min} and ${max}.`;
  }
  if (min !== undefined) {
    return `Value must be at least ${min}.`;
  }
  if (max !== undefined) {
    return `Value must be at most ${max}.`;
  }
  return null;
}

export function minMaxLengthHint(minLength?: number, maxLength?: number) {
  if (minLength !== undefined && maxLength !== undefined) {
    return `Length must be between ${minLength} and ${maxLength}.`;
  }
  if (minLength !== undefined) {
    return `Length must be at least ${minLength}.`;
  }
  if (maxLength !== undefined) {
    return `Length must be at most ${maxLength}.`;
  }
  return null;
}

export function minWordsHint(minWords?: number): string | null {
    if (minWords !== undefined) {
        return `Must have at least ${minWords} words.`;
    }
    return null;
}


export function hints<T>(fieldState: FieldState<T>): string[] {
    const res = [
        minMaxHint(fieldState.min?.() as number, fieldState.max?.() as number),
        minMaxLengthHint(fieldState.minLength?.() as number, fieldState.maxLength?.() as number),
        minWordsHint(fieldState.metadata(MIN_WORDS)?.() as number),
    ].filter(hint => hint !== null);

    return res;
}