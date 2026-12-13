import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnauthorizedContent } from './unauthorized-content';

describe('UnauthorizedContent', () => {
  let component: UnauthorizedContent;
  let fixture: ComponentFixture<UnauthorizedContent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnauthorizedContent],
    }).compileComponents();

    fixture = TestBed.createComponent(UnauthorizedContent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
