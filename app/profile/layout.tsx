import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Build Your Profile",
  description:
    "Set your interests, log current skills, and define your weekly study horizon.",
};

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
