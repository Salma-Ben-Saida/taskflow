import { Component } from '@angular/core';
import { ProjectList} from './features/projects/components/project-list/project-list';
import { UserList } from './features/users/components/user-list/user-list';
import { AppHeader } from './shared/components/app-header/app-header';
import { ToastContainer } from './shared/components/toast-container/toast-container';

@Component({
  selector: 'app-root',
  imports: [AppHeader, ProjectList, UserList, ToastContainer],
  templateUrl: './app.html',
})
export class App {}
