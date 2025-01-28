import {
  Directive,
  ElementRef,
  Input,
  OnInit,
  Renderer2,
  OnDestroy,
} from '@angular/core';
import {
  animationFrameScheduler,
  BehaviorSubject,
  Subject,
  combineLatest,
  interval,
} from 'rxjs';
import {
  switchMap,
  map,
  takeWhile,
  endWith,
  distinctUntilChanged,
  takeUntil,
} from 'rxjs/operators';

/**
 * Quadratic Ease-Out Function: f(x) = x * (2 - x)
 */
const easeOutQuad = (x: number): number => x * (2 - x);

@Directive({
  selector: '[countUp]',
  standalone: true,
})
export class CountUpDirective implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  private readonly count$ = new BehaviorSubject(0);
  private readonly duration$ = new BehaviorSubject(2000);
  private start = 0;
  private currentCount = 0;

  private readonly currentCount$ = combineLatest([
    this.count$,
    this.duration$,
  ]).pipe(
    switchMap(([count, duration]) => {
      // get the time when animation is triggered
      const startTime = animationFrameScheduler.now();
      const startVal = this.currentCount;
      count -= startVal;

      return interval(0, animationFrameScheduler).pipe(
        // calculate elapsed time
        map(() => animationFrameScheduler.now() - startTime),
        // calculate progress
        map((elapsedTime) => elapsedTime / duration),
        // complete when progress is greater than 1
        takeWhile((progress) => progress <= 1),
        // apply quadratic ease-out
        // for faster start and slower end of counting
        map(easeOutQuad),
        // calculate current count
        map((progress) => {
          this.currentCount = Math.round(progress * count + startVal);
          return this.currentCount;
        }),
        // make sure that last emitted value is count
        endWith(count + startVal),
        distinctUntilChanged()
      );
    })
  );

  @Input('countUp')
  set count(count: number) {
    this.count$.next(count);
  }

  @Input()
  set duration(duration: number) {
    this.duration$.next(duration);
  }

  constructor(
    private readonly elementRef: ElementRef,
    private readonly renderer: Renderer2 // private readonly destroy$: Destroy
  ) {}

  ngOnInit(): void {
    this.displayCurrentCount();
  }

  ngOnDestroy() {
    this.destroy$.next(); // Emit a value when the directive is destroyed
    this.destroy$.complete(); // Complete the subject
  }

  private displayCurrentCount(): void {
    this.currentCount$
      .pipe(takeUntil(this.destroy$))
      .subscribe((currentCount) => {
        const formattedCount =
          currentCount < 100
            ? currentCount.toString()
            : (currentCount / 100).toFixed(2);
        this.renderer.setProperty(
          this.elementRef.nativeElement,
          'innerHTML',
          formattedCount
        );
      });
  }
}
