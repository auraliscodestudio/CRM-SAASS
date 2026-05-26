import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { PrismaService } from "../prisma/prisma.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";

type SafeUser = {
  id: string;
  email: string;
  name: string | null;
  role: string;
};

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (exists) throw new ConflictException("Email already registered");
    const hashed = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { email: dto.email, password: hashed, name: dto.name },
    });
    return this.sign(this.toSafe(user));
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException("Invalid credentials");
    }
    return this.sign(this.toSafe(user));
  }

  async me(userId: string): Promise<SafeUser> {
    const u = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!u) throw new NotFoundException();
    return this.toSafe(u);
  }

  private toSafe(u: {
    id: string;
    email: string;
    name: string | null;
    role: string;
  }): SafeUser {
    return { id: u.id, email: u.email, name: u.name, role: u.role };
  }

  private sign(user: SafeUser) {
    const access_token = this.jwt.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
    return { access_token, user };
  }
}
