import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Matched Career Roles",
  description:
    "Compare grounded entry-level role suggestions and deterministic readiness percentages.",
};

export default function RolesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
