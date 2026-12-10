import { FormControl, FormGroup } from '@angular/forms';
import { doneRequiresDueDate, dueDateNotPast, notBlank, todayIso } from './task.validators';

describe('task validators', () => {
  it('notBlank rejects whitespace-only titles', () => {
    expect(notBlank()(new FormControl('   '))).toEqual({ blank: true });
    expect(notBlank()(new FormControl('Développer la page d’accueil'))).toBeNull();
    expect(notBlank()(new FormControl(''))).toBeNull(); // laissé à required
  });

  it('dueDateNotPast rejects past dates and accepts today', () => {
    const validator = dueDateNotPast();
    expect(validator(new FormControl('2000-01-01'))?.['pastDate']).toBeTruthy();
    expect(validator(new FormControl(todayIso()))).toBeNull();
  });

  it('dueDateNotPast accepts an unchanged past date (edit mode)', () => {
    expect(dueDateNotPast(() => '2000-01-01')(new FormControl('2000-01-01'))).toBeNull();
  });

  it('doneRequiresDueDate flags a finished task without due date', () => {
    const group = new FormGroup({ status: new FormControl('Terminé'), dueDate: new FormControl('') });
    expect(doneRequiresDueDate()(group)).toEqual({ doneNeedsDueDate: true });
    group.get('dueDate')!.setValue(todayIso());
    expect(doneRequiresDueDate()(group)).toBeNull();
  });
});
