import { redirect } from "next/navigation";
import { DEFAULT_USER_ID } from "@/lib/auth";

export default function HomePage() {
  redirect(`/dashboard?user=${DEFAULT_USER_ID}`);
}
