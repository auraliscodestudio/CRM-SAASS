import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator";

export class RegisterDto {
  @IsEmail()
  @MaxLength(254)
  email!: string;

  // Min 8 chars, at least one letter and one number.
  @IsString()
  @MinLength(8, { message: "La contrasena debe tener al menos 8 caracteres." })
  @MaxLength(128)
  @Matches(/[A-Za-z]/, {
    message: "La contrasena debe contener al menos una letra.",
  })
  @Matches(/[0-9]/, {
    message: "La contrasena debe contener al menos un numero.",
  })
  password!: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  name?: string;
}
