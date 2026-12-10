import { Component, computed, effect, inject, input, output, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../../../core/services/user.service';
import { Task, TaskPriority, TaskStatus } from '../../models/task.model';
import {
  doneRequiresDueDate,
  dueDateNotPast,
  notBlank,
} from '../../../../shared/validators/task.validators';

/** Données validées émises vers le parent (sans id : il est généré par le service). */
export type TaskFormValue = Omit<Task, 'id'>;

type FieldName = 'title' | 'description' | 'priority' | 'status' | 'dueDate' | 'assigneeId';

@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule],
  templateUrl: './task-form.html',
})
export class TaskForm {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);

  readonly priorities: TaskPriority[] = ['Haute', 'Moyenne', 'Basse'];
  readonly statuses: TaskStatus[] = ['En attente', 'En cours', 'Terminé'];
  readonly users = this.userService.users;

  /** Tâche à modifier ; `null` = création. */
  task = input<Task | null>(null);
  saving = input(false);

  saved = output<TaskFormValue>();
  cancelled = output<void>();

  protected readonly isEdit = computed(() => this.task() !== null);

  /** Échéance d'origine en mode édition : une date déjà dépassée reste acceptée tant qu'elle n'est pas modifiée. */
  private originalDueDate: string | null = null;

  protected readonly form = this.fb.nonNullable.group(
    {
      title: ['', [Validators.required, Validators.minLength(3), notBlank()]],
      description: ['', [Validators.maxLength(200)]],
      priority: ['Moyenne' as TaskPriority, [Validators.required]],
      status: ['En attente' as TaskStatus, [Validators.required]],
      dueDate: ['', [Validators.required, dueDateNotPast(() => this.originalDueDate)]],
      assigneeId: [null as number | null],
    },
    { validators: [doneRequiresDueDate()] },
  );

  constructor() {
    this.userService.loadUsers();

    // Préremplissage en mode édition (patchValue) ou remise à zéro en création.
    effect(() => {
      const task = this.task();
      untracked(() => {
        this.originalDueDate = task?.dueDate ?? null;
        if (task) {
          this.form.patchValue({
            title: task.title,
            description: task.description ?? '',
            priority: task.priority,
            status: task.status,
            dueDate: task.dueDate ?? '',
            assigneeId: task.assigneeId ?? null,
          });
        } else {
          this.form.reset();
        }
      });
    });

    // Le validateur de date dépend du statut : on le réévalue à chaque changement.
    this.form.controls.status.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.form.controls.dueDate.updateValueAndValidity());
  }

  protected control(name: FieldName) {
    return this.form.controls[name];
  }

  /** Erreur visible : champ invalide ET touché. */
  protected showError(name: FieldName): boolean {
    const c = this.control(name);
    return c.invalid && c.touched;
  }

  /** Indication « valide » : seulement si l'utilisateur a saisi quelque chose. */
  protected showValid(name: FieldName): boolean {
    const c = this.control(name);
    return c.valid && c.touched && c.value !== '' && c.value !== null;
  }

  protected get groupError(): boolean {
    return !!this.form.errors?.['doneNeedsDueDate'] && this.form.controls.status.touched;
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const value: TaskFormValue = {
      title: raw.title.trim(),
      description: raw.description.trim() || undefined,
      priority: raw.priority,
      status: raw.status,
      dueDate: raw.dueDate || undefined,
      assigneeId: raw.assigneeId ?? undefined,
    };
    console.log('Tâche soumise :', value);
    this.saved.emit(value);
  }

  /** Vrai si l'utilisateur a modifié le formulaire (confirmation avant fermeture de la fenêtre). */
  isDirty(): boolean {
    return this.form.dirty;
  }

  /** Réinitialise le formulaire (appelé par le parent après un enregistrement réussi). */
  reset(): void {
    this.form.reset();
  }
}
