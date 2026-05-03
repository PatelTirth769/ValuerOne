import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CourtValuationComponent } from './court-valuation.component';

describe('CourtValuationComponent', () => {
  let component: CourtValuationComponent;
  let fixture: ComponentFixture<CourtValuationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CourtValuationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CourtValuationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
