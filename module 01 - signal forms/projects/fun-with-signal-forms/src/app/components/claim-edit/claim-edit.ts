import { Component, input, model } from '@angular/core';
import { FieldTree, form, FormField, FormValueControl } from '@angular/forms/signals';
import { Claim } from '../../models/process.model';
import { claimSchema } from '../../validators/claim.schema';
import { FieldWrapper } from '../field-wrapper/field-wrapper';

@Component({
  imports: [FormField, FieldWrapper],
  selector: 'app-claim-edit',
  styleUrl: './claim-edit.css',
  templateUrl: './claim-edit.html',
})
export class ClaimEdit implements FormValueControl<Claim> {
  readonly value = model<Claim>({
    claimNum: 0, 
    description: '',
    summary: '', 
    endDate: '', 
    startDate: '', 
  });

  readonly formField = input.required<FieldTree<Claim>>();
  readonly caption = input.required<string>();


}

