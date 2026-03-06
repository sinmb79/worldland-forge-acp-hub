import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";

export const demoSessionCookie = "forge-acp-demo-user-id";

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const userId = cookieStore.get(demoSessionCookie)?.value;

  if (!userId) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: userId },
    include: { providerProfile: true },
  });
}

export async function requireCurrentUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  return user;
}

export function setDemoSessionOnResponse(response: NextResponse, userId: string) {
  response.cookies.set(demoSessionCookie, userId, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
  });
}

export function clearDemoSessionOnResponse(response: NextResponse) {
  response.cookies.delete(demoSessionCookie);
}

export function isAdmin(role: string) {
  return role === "ADMIN";
}

export function isProvider(role: string) {
  return role === "PROVIDER";
}
