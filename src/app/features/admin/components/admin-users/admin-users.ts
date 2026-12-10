import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';

@Component({
  selector: 'app-admin-users',
  imports: [RouterLink],
  templateUrl: './admin-users.html',
})
export class AdminUsers {
  private readonly userService = inject(UserService);

  protected readonly users = this.userService.users;

  constructor() {
    this.userService.loadUsers();
  }
}
