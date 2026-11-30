# Module 01 - Angular Signal Forms

In this module, we learned how to build forms with Angular Signal Forms.
We started with a simple form and continued to reusable validators, custom
controls, nested components, submission, field wrappers, and schema metadata.

## 1. We created a typed Signal Form

We kept the form data in an Angular signal. We then used `form(...)` to create
a form tree from that data.

The sample project created the model signal and the form in
[app.ts](./projects/fun-with-signal-forms/src/app/app.ts):

```ts
readonly data = signal(SAMPLE_PROCESS);

readonly processForm = form(this.data, (path) => {
  // Form rules were added here.
});
```

We connected each editor to a field with `[formField]`. Signal Forms then kept
the control and the model in sync. We did not need to write input event
handlers.

The sample project used this pattern in
[app.html](./projects/fun-with-signal-forms/src/app/app.html):

```html
<select [formField]="processForm.type">
  <option value="holiday">Holiday</option>
  <option value="sick-days">Sick</option>
</select>

<input type="text" [formField]="processForm.key" />
```

## 2. We defined reactive validation and field behavior

We used built-in schema functions such as:

- `required`
- `min` and `max`
- `minLength` and `maxLength`
- `hidden`
- `disabled`

We added validation messages, including messages that changed when another
field changed.

We used `when` to turn a rule on only in some cases. We used `valueOf` to read
another field's value and `stateOf` to read another field's state.

The sample project showed these ideas in
[app.ts](./projects/fun-with-signal-forms/src/app/app.ts):

```ts
required(path.key, {
  message: 'Key is required',
  when: (ctx) => ctx.valueOf(path.type) === 'holiday',
});

minLength(
  path.key,
  (ctx) => (ctx.valueOf(path.type) === 'holiday' ? 5 : 10),
  {
    message: (ctx) =>
      `Key must be at least ${
        ctx.valueOf(path.type) === 'holiday' ? 5 : 10
      } characters long`,
  },
);

hidden(path.clerk, {
  when: (ctx) => ctx.stateOf(path.key).invalid(),
});
```

We also disabled the complete form while it was submitting:

```ts
disabled(path, {
  when: (ctx) => ctx.state.submitting(),
});
```

We learned that a rule could react to the rest of the form. We did not need to
repeat the same condition in the component or template.

## 3. We created global CSS classes from form state

We configured global CSS classes that depended on field state. Signal Forms
automatically added these classes to controls that used `[formField]`.

The sample project defined the global classes in
[app.config.ts](./projects/fun-with-signal-forms/src/app/app.config.ts):

```ts
provideSignalFormsConfig({
  classes: {
    invalid: (ctx) => ctx.state().touched() && ctx.state().invalid(),
    hidden: (ctx) => ctx.state().hidden(),
  },
});
```

The `invalid` class was added only after a field was touched and was invalid.
The `hidden` class followed the field's hidden state. We defined these
conditions once instead of adding class bindings to every input.

We then used the generated class to style the controls in
[styles.css](./projects/fun-with-signal-forms/src/styles.css):

```css
input,
select,
textarea {
  &.invalid {
    border-color: var(--color-error);
    background: var(--color-error-surface);
  }

  &.invalid:focus {
    border-color: var(--color-error);
    box-shadow: 0 0 var(--focus-ring-width) var(--color-error-focus-ring);
  }
}
```

This gave every invalid input the same visual style across the application.

## 4. We read and presented form state

Each field gave us reactive state. We used that state to learn if a field was:

- required
- touched
- invalid
- hidden
- limited by validation rules

We also read the field's errors and displayed their messages.

At this stage, we wrote the state-based UI directly in `app.html`. We repeated
the label, required mark, control, and errors for every field:

```html
@if (!processForm.key().hidden()) {
  <div class="field">
    <label>
      Key
      @if (processForm.key().required()) {
        <span class="required">*</span>
      }
    </label>

    <input type="text" [formField]="processForm.key" />

    @if (processForm.key().touched()) {
      @for (err of processForm.key().errors(); track err.kind) {
        <div class="error">{{ err.message }}</div>
      }
    }
  }
}
```

This helped us understand the field state directly. It also showed us that the
same UI code was repeated many times. Later in the module, we moved this code
into a reusable field wrapper.

## 5. We wrote one-off custom and cross-field validation

We used `validate` when we needed a custom rule in one place. The validation
function returned `null` when the value was valid. It returned an error object
when the value was invalid.

The main shape was:

```ts
validate(path.someField, (ctx) => {
  return valueIsValid(ctx.value())
    ? null
    : { kind: 'custom-error', message: 'The value is not valid' };
});
```

This approach was simple, but the rule stayed inside that schema. It was not
easy to use the same rule in other forms.

We used `validateTree` when one rule depended on several related fields. It
also allowed us to attach errors to specific fields.

The sample claim schema compared two dates in
[claim.schema.ts](./projects/fun-with-signal-forms/src/app/validators/claim.schema.ts):

```ts
validateTree(path, (ctx) => {
  const startDate = Date.parse(ctx.valueOf(path.startDate));
  const endDate = Date.parse(ctx.valueOf(path.endDate));

  if (startDate > endDate) {
    return [
      {
        kind: 'endDateBeforeStartDate',
        fieldTree: ctx.fieldTreeOf(path.endDate),
        message: 'End date must be after start date',
      },
      {
        kind: 'startDateAfterEndDate',
        fieldTree: ctx.fieldTreeOf(path.startDate),
        message: 'Start date must be before end date',
      },
    ];
  }

  return null;
});
```

## 6. We created reusable custom validators

When we wanted to use a custom rule many times, we moved it into a schema
function. The function accepted a `SchemaPath`, just like Angular's built-in
validators.

It could also accept either:

- A fixed value, such as `5`
- A `LogicFn`, which calculated a value from the form

The sample project created `minWords` in
[min-words.ts](./projects/fun-with-signal-forms/src/app/validators/min-words.ts):

```ts
export function minWords(
  path: SchemaPath<string>,
  min: number | LogicFn<string, number>,
) {
  validate(path, (ctx) => {
    const val = ctx.value();
    const threshold = typeof min === 'function' ? min(ctx) : min;

    const wordCount = val
      .trim()
      .split(/\s+/)
      .filter((word) => word.trim().length > 0).length;

    if (wordCount < threshold) {
      return {
        kind: 'min-words',
        message:
          `Description must have at least ${threshold} words ` +
          `but has ${wordCount}`,
      };
    }

    return null;
  });
}
```

After we created the reusable function, we used it like a built-in validator:

```ts
minWords(
  path.description,
  (ctx) => (ctx.valueOf(path.type) === 'holiday' ? 10 : 8),
);

minWords(path.summary, 5);
```

The important difference was:

- We used `validate` directly in a schema for a one-time custom rule.
- We created a schema function when the same custom rule had to be reusable.

## 7. We reused schemas for objects and collections

We created a schema for a model type with `schema(...)`. This kept the rules
for that type in one place.

The sample project created a reusable claim schema in
[claim.schema.ts](./projects/fun-with-signal-forms/src/app/validators/claim.schema.ts):

```ts
export const claimSchema = schema<Claim>((path) => {
  min(path.claimNum, 5);
  max(path.claimNum, 10);

  // Cross-field date validation was also added here.
});
```

We used `apply` to add that schema to one nested object. We used `applyEach` to
add it to every item in an array.

The sample project used both in
[app.ts](./projects/fun-with-signal-forms/src/app/app.ts):

```ts
apply(path.primaryClaim, claimSchema);
apply(path.secondaryClaim, claimSchema);
applyEach(path.history, claimSchema);
```

We learned that `applyEach` also worked for items that were added later.

## 8. We built reusable form components

We built two different kinds of reusable form components.

### We built atomic custom controls

An atomic custom control edited one value. It implemented
`FormValueControl<T>` and exposed a `value` model.

The sample rating control did this in
[rating.ts](./projects/fun-with-signal-forms/src/app/components/rating/rating.ts):

```ts
export class Rating implements FormValueControl<number> {
  readonly value = model(1);
  readonly max = input<number | undefined>(undefined);

  readonly effectiveMax = computed(() => this.max() ?? 5);
  readonly stars = computed(() =>
    Array.from({ length: this.effectiveMax() }, (_, i) => i + 1),
  );
}
```

We bound the custom control in the same way as a native control:

```html
<app-rating [formField]="processForm.difficulty" />
```

Signal Forms connected supported control members such as the value, limits,
touch state, and disabled state.

### We built nested form components

A nested form component edited a branch of the existing form. It received a
`FieldTree<T>` from its parent. It did not create a second form and did not copy
the model value.

The sample claim editor accepted a field tree in
[claim-edit.ts](./projects/fun-with-signal-forms/src/app/components/claim-edit/claim-edit.ts):

```ts
readonly formField = input.required<FieldTree<Claim>>();
```

Its template read child fields from that branch in
[claim-edit.html](./projects/fun-with-signal-forms/src/app/components/claim-edit/claim-edit.html):

```html
@let claimForm = formField();

<input type="number" [formField]="claimForm.claimNum" />
<textarea [formField]="claimForm.description" rows="4"></textarea>
<input type="date" [formField]="claimForm.startDate" />
```

## 9. We handled form submission

We connected the form tree to a real HTML form with `[formRoot]`:

```html
<form class="form" [formRoot]="processForm">
  <!-- Form fields -->
  <button type="submit">
    @if (processForm().submitting()) {
      Submitting...
    } @else {
      Go
    }
  </button>
</form>
```

We added an asynchronous `action`. The action returned `null` for success, or
validation errors for failure.

The sample project returned a server-style error for one field in
[app.ts](./projects/fun-with-signal-forms/src/app/app.ts):

```ts
action: async (fieldTree) => {
  const val = fieldTree().value();
  await new Promise((resolve) => setTimeout(resolve, 5000));

  if (val.key === '1234567890') {
    return [
      {
        kind: 'key-already-taken',
        message: 'The key is already taken',
        fieldTree: fieldTree.key,
      },
    ];
  }

  return null;
},
```

We also handled an invalid submit. We found the first error and focused its
bound control:

```ts
onInvalid: (fieldTree) => {
  const errors = fieldTree().errorSummary();
  const firstError = errors[0];

  if (firstError) {
    firstError.fieldTree().focusBoundControl();
  }
},
```

We learned that submission errors could belong to one field or to the complete
form.

## 10. We removed repeated field UI with a wrapper

Many fields needed the same UI:

- A label
- A required mark
- Hints
- Error messages
- Hidden-state handling

Earlier, we had written this UI directly in `app.html` for every field. We then
created one field wrapper, moved the repeated state-based UI into it, and
projected each editor with `<ng-content>`.

The wrapper found the projected `FormField` directive in
[field-wrapper.ts](./projects/fun-with-signal-forms/src/app/components/field-wrapper/field-wrapper.ts):

```ts
readonly formField = contentChild.required(FormField<T>);
readonly fieldState = computed(() => this.formField().state());
```

The wrapper template projected the real editor in
[field-wrapper.html](./projects/fun-with-signal-forms/src/app/components/field-wrapper/field-wrapper.html):

```html
@if (!hidden()) {
  <label>
    {{ labelToDisplay() }}
    @if (required()) {
      <span class="required">*</span>
    }
  </label>

  <ng-content></ng-content>

  @if (touched() && invalid()) {
    @for (err of errors(); track err.kind) {
      <div class="error">{{ err.message }}</div>
    }
  }
}
```

We kept `[formField]` on the editor, not on the wrapper:

```html
<app-field-wrapper label="Key">
  <input type="text" [formField]="processForm.key" />
</app-field-wrapper>
```

## 11. We drove UI with schema metadata

We learned that schema logic could provide UI information without making a
field invalid.

We created custom metadata keys with `createMetadataKey`. We published values
with `metadata`.

The sample project defined copy and label metadata in
[copyable.ts](./projects/fun-with-signal-forms/src/app/validators/copyable.ts):

```ts
export const COPYABLE = createMetadataKey<boolean>();

export function copyable(
  path: SchemaPath<string>,
  copyable: LogicFn<string, boolean>,
) {
  metadata(path, COPYABLE, copyable);
}

export const LABEL = createMetadataKey<string>();

export function label(
  path: SchemaPath<string>,
  label: LogicFn<string, string>,
) {
  metadata(path, LABEL, label);
}
```

The schema decided when a field was copyable:

```ts
copyable(path.summary, (_) => true);
copyable(path.description, (ctx) => !ctx.value().includes('secret'));
```

The field wrapper read the metadata without knowing the business rule:

```ts
readonly labelFromMetadata = computed(
  () => this.fieldState().metadata(LABEL)?.() ?? '',
);

readonly copyable = computed(
  () => this.fieldState().metadata(COPYABLE)?.() ?? false,
);
```

We also published metadata from a custom validator. The sample `minWords`
validator exposed its active limit:

```ts
export const MIN_WORDS = createMetadataKey<number>();

metadata(
  path,
  MIN_WORDS,
  (ctx) => (typeof min === 'function' ? min(ctx) : min),
);
```

The wrapper used that metadata to show a helpful hint before an error happened.
In the exercises, we used the same idea for recommendations and custom-control
options.

## What we achieved

By the end of the module, we had built forms where:

- The model stayed typed and reactive.
- Validation rules stayed in schemas.
- Rules reacted to values and states from other fields.
- Custom validators could be simple or reusable.
- Nested objects and arrays reused the same schemas.
- Native controls and custom controls used the same form tree.
- Submission errors joined the normal validation system.
- Reusable wrappers removed repeated template code.
- Metadata connected schema decisions to reusable UI.

The main design idea was separation of responsibilities:

| Part | What it did |
|---|---|
| Model | Held the form data |
| Schema | Defined validation, behavior, and metadata |
| Field wrapper | Displayed labels, hints, and errors |
| Native or custom control | Edited one value |
| Nested component | Arranged a related branch of fields |
| Submission action | Sent data and returned server errors |
