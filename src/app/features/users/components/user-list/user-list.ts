import { Component, inject, signal } from '@angular/core';
import { UserService } from '../../../../core/services/user.service';
import { User } from '../../models/user.model';
import { UserCard } from '../user-card/user-card';
import { ProjectService } from '../../../../core/services/project.service';

@Component({
  imports: [UserCard],
  selector: 'app-user-list',
  styleUrl: './user-list.css',
  templateUrl: './user-list.html',
})

export class UserList {
  users = signal<User[]>([]);

  private userService = inject(UserService);
  private projectService = inject(ProjectService);

  constructor() {
    console.log(
      'UserList utilise ProjectService ID =',
      this.projectService.instanceId
    );

    this.userService.getUsers().subscribe(u => this.users.set(u));
  }
}

