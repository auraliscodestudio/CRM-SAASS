import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
type SafeUser = {
    id: string;
    email: string;
    name: string | null;
    role: string;
};
export declare class AuthService {
    private prisma;
    private jwt;
    constructor(prisma: PrismaService, jwt: JwtService);
    register(dto: RegisterDto): Promise<{
        access_token: string;
        user: SafeUser;
    }>;
    login(dto: LoginDto): Promise<{
        access_token: string;
        user: SafeUser;
    }>;
    me(userId: string): Promise<SafeUser>;
    private toSafe;
    private sign;
}
export {};
