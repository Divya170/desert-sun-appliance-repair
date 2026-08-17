import { Transform } from 'class-transformer';
import { IsEmail, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength, Validate, ValidationArguments, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';

const trim = ({ value }: { value: any }) => (typeof value === 'string' ? value.trim() : value);

/** Mirrors the prototype rule: at least 10 digits once non-digits are stripped. */
@ValidatorConstraint({ name: 'phoneDigits', async: false })
export class PhoneDigits implements ValidatorConstraintInterface {
  validate(value: string) {
    return typeof value === 'string' && value.replace(/\D/g, '').length >= 10;
  }
  defaultMessage(_args: ValidationArguments) {
    return 'That phone number looks too short.';
  }
}

export class CreateServiceRequestDto {
  @Transform(trim)
  @IsString({ message: 'Enter the name we should ask for.' })
  @MinLength(1, { message: 'Enter the name we should ask for.' })
  @MaxLength(120, { message: 'That name is too long.' })
  name: string;

  @Transform(trim)
  @IsString({ message: 'Enter a phone number so we can confirm.' })
  @MinLength(1, { message: 'Enter a phone number so we can confirm.' })
  @Validate(PhoneDigits)
  phone: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : ''))
  @IsOptional()
  @IsEmail({}, { message: 'Check the email address format.' })
  email?: string;

  @Transform(trim)
  @IsString({ message: 'We need the service address.' })
  @MinLength(1, { message: 'We need the service address.' })
  @MaxLength(255, { message: 'That address is too long.' })
  address: string;

  @Transform(trim)
  @IsString({ message: 'Choose the appliance that needs repair.' })
  @MinLength(1, { message: 'Choose the appliance that needs repair.' })
  appliance: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(80, { message: 'That brand name is too long.' })
  brand?: string;

  @Transform(trim)
  @IsString({ message: 'Describe what the appliance is doing.' })
  @MinLength(12, { message: 'A little more detail helps — what happens and when?' })
  @MaxLength(4000, { message: 'That description is too long.' })
  problem: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Choose a valid date.' })
  preferredDate?: string;

  @IsOptional()
  @IsString()
  preferredSlot?: string;

  /** Photo ids returned by POST /uploads, attached on submit. */
  @IsOptional()
  photoIds?: number[];
}
