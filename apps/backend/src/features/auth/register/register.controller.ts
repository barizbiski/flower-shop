import { AUTH_ENDPOINTS, AUTH_ROUTE, type AuthResponse } from '@flower-shop/shared';
import { Body, Controller, HttpCode, Inject, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { TokenIssuer } from '../shared/token-issuer.service.js';
import { RegisterDto } from './register.dto.js';
import { RegisterService } from './register.service.js';

@Controller(AUTH_ROUTE)
export class RegisterController {
  constructor(
    @Inject(RegisterService) private readonly registerService: RegisterService,
    @Inject(TokenIssuer) private readonly tokens: TokenIssuer,
  ) {}

  @Post(AUTH_ENDPOINTS.register)
  @HttpCode(201)
  async register(@Body() body: RegisterDto, @Res({ passthrough: true }) res: Response): Promise<AuthResponse> {
    return this.tokens.respond(res, await this.registerService.register(body));
  }
}
