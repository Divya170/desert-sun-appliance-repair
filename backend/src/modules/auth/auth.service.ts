import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { AdminUser } from '../../entities/admin-user.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(AdminUser) private readonly repo: Repository<AdminUser>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.repo.findOne({ where: { email: (email || '').toLowerCase().trim() } });
    if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
      throw new UnauthorizedException('Those credentials are not correct.');
    }
    const token = await this.jwt.signAsync(
      { sub: user.id, email: user.email, name: user.name },
      { secret: this.config.get('JWT_SECRET'), expiresIn: '12h' },
    );
    return { token, user: { id: user.id, email: user.email, name: user.name } };
  }

  async verify(token: string) {
    try {
      return await this.jwt.verifyAsync(token, { secret: this.config.get('JWT_SECRET') });
    } catch {
      throw new UnauthorizedException('Your session has expired. Sign in again.');
    }
  }
}
