// app/page.tsx - Root redirect to home

import { redirect } from "next/navigation";

export default function RootPage() {
  redirect("/home");
}
