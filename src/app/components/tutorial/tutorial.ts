import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  OnDestroy,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { emitErrorToast } from '../error-toast/error-toast.events';
import { TUTORIALS, TutorialDefinition, TutorialStep, tutorialIdsForUrl } from './tutorial-steps';

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
  bottom: number;
}

const EMPTY_STEP: TutorialStep = {
  icon: 'tips_and_updates',
  title: 'Tutorial',
  description: '',
};

@Component({
  selector: 'app-tutorial',
  templateUrl: './tutorial.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './tutorial.css',
})
export class Tutorial implements OnDestroy {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly balloonRef = viewChild<ElementRef<HTMLElement>>('balloon');

  protected readonly stepIndex = signal(0);
  protected readonly active = signal(false);
  protected readonly saving = signal(false);
  protected readonly rect = signal<Rect | null>(null);
  protected readonly targetFound = signal(false);
  protected readonly balloonHeight = signal(0);
  protected readonly activeTutorial = signal<TutorialDefinition | null>(null);
  protected readonly viewport = signal({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  protected readonly steps = computed(() => this.activeTutorial()?.steps ?? []);
  protected readonly step = computed(() => this.steps()[this.stepIndex()] ?? EMPTY_STEP);
  protected readonly isLast = computed(
    () => this.steps().length > 0 && this.stepIndex() === this.steps().length - 1,
  );

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );

  private frame = 0;
  private lastLaunchKey = '';
  private activeModal: { key: string; closeSelector: string } | null = null;
  private readonly mutationObserver = new MutationObserver(() => {
    if (this.active()) {
      this.schedulePosition();
    }
  });

  protected readonly spotlightStyle = computed(() => {
    const rect = this.rect();

    if (!rect) {
      return null;
    }

    return {
      top: `${rect.top - 6}px`,
      left: `${rect.left - 6}px`,
      width: `${rect.width + 12}px`,
      height: `${rect.height + 12}px`,
    };
  });

  protected readonly balloonStyle = computed(() => {
    const rect = this.rect();
    const viewport = this.viewport();
    const width = Math.min(360, viewport.width - 24);
    const height = this.balloonHeight() || 238;

    if (!rect) {
      return {
        left: `${Math.max(12, (viewport.width - width) / 2)}px`,
        top: `${Math.max(12, (viewport.height - height) / 2)}px`,
        width: `${width}px`,
      };
    }

    const gap = 14;
    const spaceBelow = viewport.height - rect.bottom;
    const spaceAbove = rect.top;
    const placeBelow = spaceBelow >= height + gap || spaceBelow >= spaceAbove;

    let top = placeBelow ? rect.bottom + gap : rect.top - height - gap;
    let left = rect.left + rect.width / 2 - width / 2;

    top = Math.min(Math.max(top, 12), Math.max(12, viewport.height - height - 12));
    left = Math.min(Math.max(left, 12), Math.max(12, viewport.width - width - 12));

    return {
      top: `${top}px`,
      left: `${left}px`,
      width: `${width}px`,
    };
  });

  constructor() {
    effect(() => {
      const user = this.auth.user();
      const tutorialIDs = tutorialIdsForUrl(this.currentUrl());
      const definitions = tutorialIDs
        .map((tutorialID) => TUTORIALS[tutorialID])
        .filter((definition): definition is TutorialDefinition => Boolean(definition));

      if (!user || definitions.length === 0) {
        this.lastLaunchKey = '';
        this.close();
        return;
      }

      const definition = definitions.find(
        (candidate) =>
          user.tutorials?.find((tutorial) => tutorial.id === candidate.id)?.status !== 'completed',
      );

      if (!definition) {
        this.lastLaunchKey = '';
        this.close();
        return;
      }

      const launchKey = `${user.id}:${definition.id}:${this.currentUrl()}`;

      if (launchKey !== this.lastLaunchKey) {
        this.lastLaunchKey = launchKey;
        this.start(definition);
      }
    });

    window.addEventListener('resize', this.onViewportChange);
    window.addEventListener('scroll', this.onScroll, true);
    this.mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.onViewportChange);
    window.removeEventListener('scroll', this.onScroll, true);
    this.mutationObserver.disconnect();
    cancelAnimationFrame(this.frame);
  }

  @HostListener('document:keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    if (!this.active()) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      this.skip();
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.next();
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.previous();
    }

    if (event.key === 'Tab') {
      this.trapFocus(event);
    }
  }

  protected next(): void {
    if (this.isLast()) {
      this.finish();
      return;
    }

    this.stepIndex.update((index) => index + 1);
    this.enterStep();
  }

  protected previous(): void {
    if (this.stepIndex() === 0) {
      return;
    }

    this.stepIndex.update((index) => index - 1);
    this.enterStep();
  }

  protected skip(): void {
    this.finish();
  }

  private start(definition: TutorialDefinition): void {
    this.closeActiveModal();
    this.activeTutorial.set(definition);
    this.stepIndex.set(0);
    this.active.set(true);
    this.enterStep();
  }

  private enterStep(): void {
    const currentStep = this.step();

    if (currentStep.clickSelector) {
      this.clickElement(currentStep.clickSelector);
    }

    if (currentStep.modal) {
      if (this.activeModal?.key !== currentStep.modal) {
        this.closeActiveModal();
        this.activeModal = {
          key: currentStep.modal,
          closeSelector: currentStep.closeSelector ?? '',
        };

        if (currentStep.openSelector) {
          this.clickElement(currentStep.openSelector);
        }
      }
    } else {
      this.closeActiveModal();
    }

    this.schedulePosition(true);
  }

  private closeActiveModal(): void {
    if (!this.activeModal) {
      return;
    }

    const { closeSelector } = this.activeModal;
    this.activeModal = null;

    if (closeSelector) {
      this.clickElement(closeSelector);
    }
  }

  private clickElement(selector: string): void {
    document.querySelector<HTMLElement>(selector)?.click();
  }

  private close(): void {
    if (!this.active()) {
      return;
    }

    this.closeActiveModal();
    this.active.set(false);
    this.activeTutorial.set(null);
    this.rect.set(null);
    this.targetFound.set(false);
  }

  private finish(): void {
    const tutorial = this.activeTutorial();

    if (!tutorial || this.saving()) {
      return;
    }

    this.saving.set(true);

    this.auth.completeTutorial(tutorial.id).subscribe({
      next: () => {
        this.saving.set(false);

        // Se o effect ainda não avançou para o próximo tutorial pendente,
        // garante o fechamento deste. Se já avançou, não fecha o novo tutorial.
        queueMicrotask(() => {
          if (this.activeTutorial()?.id === tutorial.id) {
            this.close();
          }
        });
      },
      error: () => {
        this.saving.set(false);
        emitErrorToast(
          'Não foi possível salvar',
          'O tutorial não pôde ser marcado como concluído. Tente novamente.',
        );
      },
    });
  }

  private readonly onViewportChange = (): void => {
    this.viewport.set({
      width: window.innerWidth,
      height: window.innerHeight,
    });
    this.schedulePosition();
  };

  private readonly onScroll = (): void => {
    if (this.active()) {
      this.schedulePosition();
    }
  };

  private schedulePosition(focus = false): void {
    cancelAnimationFrame(this.frame);

    this.frame = requestAnimationFrame(() => {
      this.position();
      this.viewport.set({
        width: window.innerWidth,
        height: window.innerHeight,
      });

      const balloon = this.balloonRef()?.nativeElement;

      if (balloon) {
        const height = Math.ceil(balloon.getBoundingClientRect().height);

        if (height > 0 && height !== this.balloonHeight()) {
          this.balloonHeight.set(height);
        }
      }

      if (focus) {
        this.balloonRef()?.nativeElement.focus({ preventScroll: true });
      }
    });
  }

  private position(): void {
    const currentStep = this.step();
    const target = this.findTarget(currentStep);

    if (!target) {
      this.rect.set(null);
      this.targetFound.set(false);
      return;
    }

    const bounds = target.getBoundingClientRect();

    this.rect.set({
      top: bounds.top,
      left: bounds.left,
      width: bounds.width,
      height: bounds.height,
      bottom: bounds.bottom,
    });
    this.targetFound.set(true);
  }

  private findTarget(step: TutorialStep): HTMLElement | null {
    const candidates = [step.target, step.fallbackTarget];

    for (const selector of candidates) {
      if (!selector) {
        continue;
      }

      const element = document.querySelector<HTMLElement>(selector);

      if (element && this.isVisible(element)) {
        return element;
      }
    }

    return null;
  }

  private isVisible(element: HTMLElement): boolean {
    const bounds = element.getBoundingClientRect();
    const style = window.getComputedStyle(element);

    return (
      bounds.width > 0 &&
      bounds.height > 0 &&
      style.display !== 'none' &&
      style.visibility !== 'hidden' &&
      style.opacity !== '0'
    );
  }

  private trapFocus(event: KeyboardEvent): void {
    const balloon = this.balloonRef()?.nativeElement;

    if (!balloon) {
      return;
    }

    const focusable = Array.from(balloon.querySelectorAll<HTMLElement>('button:not([disabled])'));

    if (focusable.length === 0) {
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const activeElement = document.activeElement as HTMLElement | null;
    const focusInside = activeElement ? balloon.contains(activeElement) : false;

    if (event.shiftKey && (!focusInside || activeElement === first)) {
      event.preventDefault();
      last.focus();
      return;
    }

    if (!event.shiftKey && (!focusInside || activeElement === last)) {
      event.preventDefault();
      first.focus();
    }
  }
}
