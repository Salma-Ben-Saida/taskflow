import { Component, inject, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ShowErrorDirective } from '../../../../shared/directives/show-error.directive';
import { emailExistsValidator } from '../../../../shared/validators/email-exists.validator';

export interface CommentFormValue {
  author: string;
  email: string;
  content: string;
}

@Component({
  selector: 'app-comment-form',
  imports: [ReactiveFormsModule, ShowErrorDirective],
  templateUrl: './comment-form.html',
})
export class CommentForm {
  private readonly fb = inject(FormBuilder);

  commentAdded = output<CommentFormValue>();

  protected readonly form = this.fb.nonNullable.group({
    author: ['', [Validators.required]],
    // Le validateur asynchrone ne s'exécute que si les validateurs synchrones passent.
    email: ['', {
      validators: [Validators.required, Validators.email],
      asyncValidators: [emailExistsValidator()],
    }],
    content: ['', [Validators.required, Validators.minLength(10)]],
  });

  protected onSubmit(): void {
    if (this.form.invalid || this.form.pending) {
      this.form.markAllAsTouched();
      return;
    }
    const { author, email, content } = this.form.getRawValue();
    this.commentAdded.emit({ author: author.trim(), email: email.trim(), content: content.trim() });
    this.form.reset();
  }
}
