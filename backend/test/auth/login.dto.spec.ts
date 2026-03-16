import { validate } from 'class-validator';
import { LoginDto } from '../../src/auth/dto/login.dto';

describe('LoginDto', () => {
  it('accepts username as identifier', async () => {
    const dto = new LoginDto();
    dto.identifier = 'leo';
    dto.password = 'Password123!';

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('accepts email as identifier', async () => {
    const dto = new LoginDto();
    dto.identifier = 'admin@company.com';
    dto.password = 'Password123!';

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });
});
