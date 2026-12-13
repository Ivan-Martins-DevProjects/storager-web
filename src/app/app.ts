import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { Topbar } from './components/topbar/topbar';
import { Tutorial } from './components/tutorial/tutorial';
import { ErrorToast } from './components/error-toast/error-toast';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Topbar, Tutorial, ErrorToast],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './app.css',
})
export class App {
  private readonly router = inject(Router);
  private static readonly plainRoutes = ['/login', '/recuperar-senha', '/verificar-email'];
  protected readonly hideTopbar = toSignal(
    this.router.events.pipe(
      map(() => App.plainRoutes.some((route) => this.router.url.startsWith(route))),
    ),
    { initialValue: App.plainRoutes.some((route) => this.router.url.startsWith(route)) },
  );
}
