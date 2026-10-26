import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'initials' })
export class InitialsPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '?';
    const result = value.trim().split(/\s+/).filter(Boolean)
      .slice(0, 2).map(w => w[0]).join('').toUpperCase();
    return result || '?';
  }
}