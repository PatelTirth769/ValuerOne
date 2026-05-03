import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BankValuationComponent } from './bank-valuation.component';

describe('BankValuationComponent', () => {
  let component: BankValuationComponent;
  let fixture: ComponentFixture<BankValuationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BankValuationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BankValuationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
