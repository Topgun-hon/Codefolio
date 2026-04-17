import jwt, { SignOptions, VerifyOptions } from "jsonwebtoken";
import { envConfig } from "@/config/env";


export const generateToken = (payload: any, expiresIn?: string): string => {
  const options: SignOptions = {
    expiresIn: expiresIn || envConfig.jwtExpire,
  };
  return jwt.sign(payload, envConfig.jwtSecret as string, options);
};

export const verifyToken = (token: string): any => {
  try {
    const options: VerifyOptions = {};
    return jwt.verify(token, envConfig.jwtSecret as string, options);
  } catch (error) {
    throw new Error("Invalid token");
  }
};
