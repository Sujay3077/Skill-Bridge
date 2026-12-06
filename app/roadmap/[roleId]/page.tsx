import { Suspense } from "react";
import type { Metadata } from "next";
import { RoadmapPageClient } from "@/components/RoadmapPageClient";
import { Container, Skeleton } from "@/components/ui";
import { getRoleById, getRoles } from "@/lib/data";

export function generateStaticParams() {
  return getRoles().map((role) => ({ roleId: role.id }));
}

export async function generateMetadata(
  props: PageProps<"/roadmap/[roleId]">
): Promise<Metadata> {
  const { roleId } = await props.params;
  const role = getRoleById(roleId);
  return {
    title: role ? `${role.title} Roadmap` : "Learning Roadmap",
    description: role
      ? `Time-bound weekly learning roadmap, portfolio builds, and study prompts for ${role.title}.`
      : "Time-bound career learning roadmap.",
  };
}

async function RoadmapContent({
  params,
}: {
  params: Promise<{ roleId: string }>;
}) {
  const { roleId } = await params;
  return <RoadmapPageClient roleId={roleId} />;
}

export default function RoadmapPage(props: PageProps<"/roadmap/[roleId]">) {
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
      <RoadmapContent params={props.params} />
    </Suspense>
  );
}
