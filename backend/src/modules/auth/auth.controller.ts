import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { AdminGuard } from './admin.guard';
import { AuthService } from './auth.service';

class LoginDto {
  @IsEmail({}, { message: 'Enter a valid email address.' }) email: string;
  @IsString() @MinLength(1, { message: 'Enter your password.' }) password: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.password);
  }

  @Get('me')
  @UseGuards(AdminGuard)
  me(@Req() req: any) {
    return req.admin;
  }
}
