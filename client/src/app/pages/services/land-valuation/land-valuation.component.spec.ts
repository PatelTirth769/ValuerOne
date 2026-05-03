import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LandValuationComponent } from './land-valuation.component';

describe('LandValuationComponent', () => {
  let component: LandValuationComponent;
  let fixture: ComponentFixture<LandValuationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LandValuationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LandValuationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
