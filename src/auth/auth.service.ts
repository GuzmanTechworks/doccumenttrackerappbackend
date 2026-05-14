import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import axios from 'axios';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  async validateUser(username: string, password: string) {
    try {
      const response = await axios.post(
        'https://e-services.cagayan.gov.ph/api/login',
        {
          username,
          password,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          timeout: 15000,
        },
      );

      const ssoUser = response.data;

      if (!ssoUser) {
        return null;
      }

      return ssoUser;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.error('SSO Login Error:', error.response?.data || error.message);
      } else if (error instanceof Error) {
        console.error('SSO Login Error:', error.message);
      } else {
        console.error('SSO Login Error:', error);
      }

      return null;
    }
  }

  async login(data: { username: string; password: string }) {
    if (!data.username || !data.password) {
      throw new BadRequestException('Username and password are required');
    }

    const user = await this.validateUser(data.username, data.password);

    if (!user) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const payload = {
      username: data.username,
      sub: user.id || user.Id || data.username,
      role: user.role || user.Role || 'User',
    };

    return {
      message: 'Login successful',
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id || user.Id || null,
        username: user.username || user.Username || data.username,
        employeeName:
          user.employeeName ||
          user.EmployeeName ||
          user.fullName ||
          user.FullName ||
          user.name ||
          user.Name ||
          data.username,
        role: user.role || user.Role || 'User',
        raw: user,
      },
    };
  }
}