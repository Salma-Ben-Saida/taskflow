import { Component, inject, signal } from '@angular/core';
import { UserService } from '../../../../core/services/user.service';
import { User } from '../../models/user.model';
import { UserCard } from '../user-card/user-card';

@Component({
  imports: [UserCard],
  selector: 'app-user-list',
  styleUrl: './user-list.css',
  templateUrl: './user-list.html',
})
export class UserList {
  users = signal<User[]>([]);
  constructor() {
    inject(UserService).getUsers().subscribe(u => this.users.set(u));
  }
}
