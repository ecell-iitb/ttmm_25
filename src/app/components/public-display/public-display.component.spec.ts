import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PublicDisplayComponent } from './public-display.component';

describe('PublicDisplayComponent', () => {
  let component: PublicDisplayComponent;
  let fixture: ComponentFixture<PublicDisplayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PublicDisplayComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PublicDisplayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
