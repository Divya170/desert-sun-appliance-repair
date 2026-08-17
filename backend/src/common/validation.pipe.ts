import { BadRequestException, ValidationPipe as NestValidationPipe, ValidationError } from '@nestjs/common';

/**
 * Returns errors keyed by field name so the frontend can render them
 * inline under each input, matching the prototype's error UI.
 */
export const validationPipe = new NestValidationPipe({
  whitelist: true,
  transform: true,
  forbidNonWhitelisted: false,
  transformOptions: { enableImplicitConversion: false },
  exceptionFactory: (errors: ValidationError[]) => {
    const flat: Record<string, string> = {};
    const walk = (errs: ValidationError[], prefix = '') => {
      errs.forEach((e) => {
        const key = prefix ? `${prefix}.${e.property}` : e.property;
        if (e.constraints) flat[key] = Object.values(e.constraints)[0];
        if (e.children?.length) walk(e.children, key);
      });
    };
    walk(errors);
    return new BadRequestException({ message: 'Validation failed', errors: flat });
  },
});
