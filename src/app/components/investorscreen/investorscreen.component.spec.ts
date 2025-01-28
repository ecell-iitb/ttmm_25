import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvestorscreenComponent } from './investorscreen.component';

describe('InvestorscreenComponent', () => {
  let component: InvestorscreenComponent;
  let fixture: ComponentFixture<InvestorscreenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InvestorscreenComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InvestorscreenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
