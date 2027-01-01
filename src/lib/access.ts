import { createHmac, timingSafeEqual } from "node:crypto";

export const ACCESS_COOKIE_NAME = "live_caption_access";

// 접속 코드를 아는 서버만 만들 수 있는 값입니다. 코드를 바꾸면 기존 쿠키는 무효가 됩니다.
export function createAccessToken(accessPassword: string) {
  return createHmac("sha256", accessPassword).update(ACCESS_COOKIE_NAME).digest("hex");
}

export function isValidAccessToken(token: string | undefined) {
  const accessPassword = process.env.ACCESS_PASSWORD;
  if (!accessPassword || !token) return false;

  const expected = Buffer.from(createAccessToken(accessPassword));
  const actual = Buffer.from(token);

  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
