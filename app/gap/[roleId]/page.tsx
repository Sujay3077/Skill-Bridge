import { Suspense } from "react";
import type { Metadata } from "next";
import { GapPageClient } from "@/components/GapPageClient";
import { Container, Skeleton } from "@/components/ui";
import { getRoleById, getRoles } from "@/lib/data";

export function generateStaticParams() {
  return getRoles().map((role) => ({ roleId: role.id }));
}

export async function generateMetadata(
  props: PageProps<"/gap/[roleId]">
): Promise<Metadata> {
  const { roleId } = await props.params;
  const role = getRoleById(roleId);
  return {
    title: role ? `${role.title} Skill Gap` : "Skill Gap",
    description: role
      ? `Deterministic skill gap breakdown and indicative readiness for ${role.title}.`
      : "Deterministic career skill gap analysis.",
  };
}

async function GapContent({
  params,
}: {
  params: Promise<{ roleId: string }>;
}) {
  const { roleId } = await params;
  return <GapPageClient roleId={roleId} />;
}

export default function GapPage(props: PageProps<"/gap/[roleId]">) {
  return (
    <Suspense
      fallback={
        <div className="py-10 sm:py-14">
          <Container className="space-y-6">
            <Skeleton variant="line" className="h-8 w-44" />
            <Skeleton variant="card" className="h-56" />
            <Skeleton variant="card" className="h-80" />
          </Container>
        </div>
      }
    >
      <GapContent params={props.params} />
    </Suspense>
  );
}
