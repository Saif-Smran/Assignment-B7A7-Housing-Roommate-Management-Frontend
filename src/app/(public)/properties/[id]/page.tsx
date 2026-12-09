import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPropertyById, getRoomById } from "@/api/properties.api";
import { RoomDetailsContent } from "@/components/room/room-details-content";
import type { PropertyDetails } from "@/interfaces";

interface PropertyDetailPageProps {
  params: Promise<{ id: string }>;
}

async function resolveProperty(
  targetId: string,
): Promise<{ property: PropertyDetails; initialRoomId?: string } | null> {
  const propRes = await getPropertyById(targetId);
  if (propRes.success && propRes.data) {
    return { property: propRes.data };
  }

  const roomRes = await getRoomById(targetId);
  if (roomRes.success && roomRes.data) {
    const parentRes = await getPropertyById(roomRes.data.propertyId);
    if (parentRes.success && parentRes.data) {
      return {
        property: parentRes.data,
        initialRoomId: roomRes.data.id,
      };
    }
  }

  return null;
}

export async function generateMetadata({
  params,
}: PropertyDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const resolved = await resolveProperty(id);

  if (!resolved) {
    return {
      title: "Property Not Found",
      description: "The requested rental property could not be found.",
    };
  }

  const { property } = resolved;
  return {
    title: property.title,
    description:
      property.description ||
      `Explore rooms at ${property.title} in ${property.city}. Verified listings with transparent pricing and direct applications.`,
  };
}

export default async function PropertyDetailPage({
  params,
}: PropertyDetailPageProps) {
  const { id } = await params;
  const resolved = await resolveProperty(id);

  if (!resolved) {
    notFound();
  }

  return (
    <RoomDetailsContent
      property={resolved.property}
      initialRoomId={resolved.initialRoomId}
    />
  );
}
