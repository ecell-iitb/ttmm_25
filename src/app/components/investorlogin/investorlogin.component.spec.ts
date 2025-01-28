import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvestorloginComponent } from './investorlogin.component';

describe('InvestorloginComponent', () => {
  let component: InvestorloginComponent;
  let fixture: ComponentFixture<InvestorloginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InvestorloginComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InvestorloginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
