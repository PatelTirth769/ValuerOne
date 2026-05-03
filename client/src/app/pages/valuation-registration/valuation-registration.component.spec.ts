import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ValuationRegistrationComponent } from './valuation-registration.component';

describe('ValuationRegistrationComponent', () => {
  let component: ValuationRegistrationComponent;
  let fixture: ComponentFixture<ValuationRegistrationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ValuationRegistrationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ValuationRegistrationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
