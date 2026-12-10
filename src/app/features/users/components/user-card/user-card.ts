import { Component, computed, input } from '@angular/core';
import { LowerCasePipe, NgClass, NgStyle, TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { User, UserRole } from '../../models/user.model';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';

@Component({
  imports: [RouterLink, NgClass, NgStyle, TitleCasePipe, LowerCasePipe, InitialsPipe],
  selector: 'app-user-card',
  styleUrl: './user-card.css',
  templateUrl: './user-card.html',
  host: { class: 'block' },
})
export class UserCard {
  user = input.required<User>();
  /** Nombre de tâches assignées / terminées (fournis par UserList). */
  taskCount = input(0);
  doneCount = input(0);

  progress = computed(() => (this.taskCount() === 0 ? 0 : (this.doneCount() / this.taskCount()) * 100));

  roleColors: Record<UserRole, string> = {
    'Développeur': '#4f46e5',
    'Designer': '#db2777',
    'Chef de projet': '#d97706',
    'Testeur': '#0d9488',
  };
}
