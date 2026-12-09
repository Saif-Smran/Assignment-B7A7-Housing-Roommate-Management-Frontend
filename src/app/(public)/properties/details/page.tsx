import { notFound, redirect } from "next/navigation";

interface PropertiesDetailsPageProps {
  searchParams: Promise<{
    id?: string;
    propertyId?: string;
    roomId?: string;
  }>;
}

export default async function PropertiesDetailsPage({
  searchParams,
}: PropertiesDetailsPageProps) {
  const resolvedParams = await searchParams;
  const targetId =
    resolvedParams.id || resolvedParams.propertyId || resolvedParams.roomId;

  if (!targetId) {
    notFound();
  }

  redirect(`/properties/${encodeURIComponent(targetId)}`);
}
