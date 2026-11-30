import { Controller, Get } from '@nestjs/common';

/** Liveness probe for load balancers and local tooling. Outside `/v1`; carries no tenant data. */
@Controller('healthz')
export class HealthController {
  @Get()
  check(): { status: 'ok' } {
    return { status: 'ok' };
  }
}
