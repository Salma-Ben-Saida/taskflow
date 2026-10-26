import { Component, input } from '@angular/core';
import { LowerCasePipe, NgClass, NgStyle, TitleCasePipe } from '@angular/common';
import { User, UserRole } from '../../models/user.model';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';

@Component({
  imports: [NgClass, NgStyle, TitleCasePipe, LowerCasePipe, InitialsPipe],
  selector: 'app-user-card',
  styleUrl: './user-card.css',
  templateUrl: './user-card.html',
})
export class UserCard {
  user = input.required<User>();

  roleColors: Record<UserRole, string> = {
    'Développeur': '#4f46e5',
    'Designer': '#db2777',
    'Chef de projet': '#d97706',
    'Testeur': '#0d9488',
  };
}