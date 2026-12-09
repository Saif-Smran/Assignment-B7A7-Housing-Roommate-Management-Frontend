"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import { createProperty, uploadPropertyImages } from "@/api/properties.api";
import { createRoom } from "@/api/rooms.api";
import {
  OwnerPageHeader,
  ownerSectionClass,
} from "@/components/owner/owner-ui";
import { PropertyImageUploader } from "@/components/owner/property-image-uploader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Draft = {
  title: string;
  description: string;
  propertyType: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  amenities: string;
  rooms: {
    id: string;
    roomNumber: string;
    roomType: string;
    capacity: string;
    rentAmount: string;
    securityDeposit: string;
    description: string;
  }[];
};

const initialDraft: Draft = {
  title: "",
  description: "",
  propertyType: "Apartment",
  address: "",
  city: "",
  state: "",
  country: "Bangladesh",
  zipCode: "",
  amenities: "",
  rooms: [
    {
      id: "room-1",
      roomNumber: "",
      roomType: "Single",
      capacity: "1",
      rentAmount: "",
      securityDeposit: "",
      description: "",
    },
  ],
};

export default function NewOwnerPropertyPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [pendingImages, setPendingImages] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [statusLabel, setStatusLabel] = useState<string | null>(null);
  const [createdPropertyId, setCreatedPropertyId] = useState<string | null>(
    null,
  );

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const updateRoom = (
    index: number,
    key: keyof Draft["rooms"][number],
    value: string,
  ) =>
    setDraft((current) => ({
      ...current,
      rooms: current.rooms.map((room, roomIndex) =>
        roomIndex === index ? { ...room, [key]: value } : room,
      ),
    }));

  function next() {
    if (step === 1 && (!draft.title || !draft.address || !draft.city)) {
      toast.error("Title, address, and city are required.");
      return;
    }
    if (
      step === 3 &&
      draft.rooms.some((room) => !room.roomType || !room.rentAmount)
    ) {
      toast.error("Each room needs a type and rent amount.");
      return;
    }
    setStep((current) => Math.min(4, current + 1));
  }

  async function submit() {
    setSaving(true);
    try {
      let propertyId = createdPropertyId;

      if (!propertyId) {
        setStatusLabel("Creating property listing...");
        const propertyResponse = await createProperty({
          title: draft.title.trim(),
          description: draft.description.trim() || null,
          address: draft.address.trim(),
          city: draft.city.trim(),
          state: draft.state.trim() || null,
          country: draft.country.trim() || "Bangladesh",
          zipCode: draft.zipCode.trim() || null,
          propertyType: draft.propertyType.trim() || "Apartment",
          amenities: draft.amenities
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
        });

        if (!propertyResponse.success || !propertyResponse.data) {
          toast.error(propertyResponse.message || "Unable to create property.");
          return;
        }
        propertyId = propertyResponse.data.id;
        setCreatedPropertyId(propertyId);
      }

      if (pendingImages.length > 0) {
        setStatusLabel(`Uploading ${pendingImages.length} photo(s)...`);
        const uploadRes = await uploadPropertyImages(propertyId, pendingImages);
        if (!uploadRes.success) {
          toast.warning(
            uploadRes.message ||
              "Property created, but image upload failed. You can retry on the edit page.",
          );
        } else {
          setPendingImages([]);
        }
      }

      for (let idx = 0; idx < draft.rooms.length; idx += 1) {
        const room = draft.rooms[idx];
        setStatusLabel(`Adding room ${idx + 1} of ${draft.rooms.length}...`);
        const roomResponse = await createRoom(propertyId, {
          roomNumber: room.roomNumber || undefined,
          roomType: room.roomType,
          capacity: Number(room.capacity) || 1,
          rentAmount: Number(room.rentAmount),
          securityDeposit: room.securityDeposit
            ? Number(room.securityDeposit)
            : undefined,
          description: room.description || undefined,
        });
        if (!roomResponse.success) {
          toast.error(
            roomResponse.message ||
              `Property saved, but Room ${idx + 1} failed. Manage rooms from the property page.`,
          );
          router.push(`/dashboard/owner/properties/${propertyId}`);
          return;
        }
      }

      toast.success("Property, photos, and rooms created!");
      router.push(`/dashboard/owner/properties/${propertyId}`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unexpected error while creating property.",
      );
    } finally {
      setSaving(false);
      setStatusLabel(null);
    }
  }

  return (
    <section className={ownerSectionClass}>
      <OwnerPageHeader
        title="Add a property"
        description="Create a listing, upload photos, and define its rooms in four steps."
        action={
          <Link
            href="/dashboard/owner/properties"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Back to properties
          </Link>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[180px_1fr]">
        <div className="space-y-2">
          {["Basics", "Photos & Amenities", "Rooms", "Review"].map(
            (label, index) => (
              <div
                key={label}
                className={`rounded-lg border p-3 text-sm ${step === index + 1 ? "border-indigo-500 bg-indigo-500/10 font-semibold" : "text-muted-foreground"}`}
              >
                <span className="mr-2">{index + 1}</span>
                {label}
              </div>
            ),
          )}
        </div>
        <Card>
          <CardHeader>
            <CardTitle>
              {
                [
                  "Property basics",
                  "Amenities and photos",
                  "Rooms",
                  "Review and submit",
                ][step - 1]
              }
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {step === 1 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {(
                  [
                    ["title", "Title"],
                    ["address", "Address"],
                    ["city", "City"],
                    ["state", "State / Division"],
                    ["country", "Country"],
                    ["zipCode", "ZIP / Postal code"],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    htmlFor={`new-${key}`}
                    key={key}
                    className="space-y-1 text-sm"
                  >
                    <span>{label}</span>
                    <Input
                      id={`new-${key}`}
                      value={draft[key]}
                      onChange={(event) => update(key, event.target.value)}
                    />
                  </label>
                ))}
                <label htmlFor="new-propertyType" className="space-y-1 text-sm">
                  <span>Property type</span>
                  <select
                    id="new-propertyType"
                    value={draft.propertyType}
                    onChange={(event) =>
                      update("propertyType", event.target.value)
                    }
                    className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                  >
                    <option value="Apartment">Apartment</option>
                    <option value="House">House</option>
                    <option value="Studio">Studio</option>
                    <option value="Hostel">Hostel</option>
                    <option value="Shared Flat">Shared Flat</option>
                  </select>
                </label>
                <label
                  htmlFor="new-description"
                  className="space-y-1 text-sm sm:col-span-2"
                >
                  <span>Description</span>
                  <textarea
                    id="new-description"
                    value={draft.description}
                    onChange={(event) =>
                      update("description", event.target.value)
                    }
                    className="min-h-24 w-full rounded-md border bg-background px-3 py-2 text-sm"
                  />
                </label>
              </div>
            )}
            {step === 2 && (
              <div className="space-y-6">
                <label
                  htmlFor="new-amenities"
                  className="block space-y-1 text-sm"
                >
                  <span>Amenities</span>
                  <Input
                    id="new-amenities"
                    value={draft.amenities}
                    onChange={(event) =>
                      update("amenities", event.target.value)
                    }
                    placeholder="WiFi, Parking, Lift, Generator Backup"
                  />
                  <span className="text-xs text-muted-foreground">
                    Separate amenities with commas.
                  </span>
                </label>
                <PropertyImageUploader
                  pendingFiles={pendingImages}
                  onPendingFilesChange={setPendingImages}
                  disabled={saving}
                />
              </div>
            )}
            {step === 3 && (
              <div className="space-y-4">
                {draft.rooms.map((room, index) => (
                  <div key={room.id} className="rounded-lg border p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-sm font-semibold">Room {index + 1}</p>
                      {draft.rooms.length > 1 && (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Remove room"
                          onClick={() =>
                            update(
                              "rooms",
                              draft.rooms.filter(
                                (_, roomIndex) => roomIndex !== index,
                              ),
                            )
                          }
                        >
                          <Trash2 />
                        </Button>
                      )}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {(
                        [
                          ["roomNumber", "Room number"],
                          ["roomType", "Room type"],
                          ["capacity", "Capacity"],
                          ["rentAmount", "Rent amount (BDT)"],
                          ["securityDeposit", "Security deposit (BDT)"],
                        ] as const
                      ).map(([key, label]) => (
                        <label
                          htmlFor={`${room.id}-${key}`}
                          key={key}
                          className="space-y-1 text-sm"
                        >
                          <span>{label}</span>
                          <Input
                            id={`${room.id}-${key}`}
                            type={
                              [
                                "capacity",
                                "rentAmount",
                                "securityDeposit",
                              ].includes(key)
                                ? "number"
                                : "text"
                            }
                            value={room[key]}
                            onChange={(event) =>
                              updateRoom(index, key, event.target.value)
                            }
                          />
                        </label>
                      ))}
                      <label
                        htmlFor={`${room.id}-description`}
                        className="space-y-1 text-sm sm:col-span-2"
                      >
                        <span>Description</span>
                        <Input
                          id={`${room.id}-description`}
                          value={room.description}
                          onChange={(event) =>
                            updateRoom(index, "description", event.target.value)
                          }
                        />
                      </label>
                    </div>
                  </div>
                ))}
                <Button
                  variant="outline"
                  onClick={() =>
                    update("rooms", [
                      ...draft.rooms,
                      {
                        id: `room-${Date.now()}`,
                        roomNumber: "",
                        roomType: "Single",
                        capacity: "1",
                        rentAmount: "",
                        securityDeposit: "",
                        description: "",
                      },
                    ])
                  }
                >
                  <Plus /> Add room
                </Button>
              </div>
            )}
            {step === 4 && (
              <div className="space-y-4 text-sm">
                <div>
                  <p className="font-semibold">{draft.title}</p>
                  <p className="text-muted-foreground">
                    {draft.propertyType} · {draft.address}, {draft.city},{" "}
                    {draft.country}
                  </p>
                </div>
                <p>{draft.description || "No description provided."}</p>
                <p>
                  <span className="font-medium">Amenities:</span>{" "}
                  {draft.amenities || "None"}
                </p>
                <p>
                  <span className="font-medium">Selected Photos:</span>{" "}
                  {pendingImages.length} file(s) ready to upload
                </p>
                <div className="space-y-2">
                  {draft.rooms.map((room, index) => (
                    <div key={room.id} className="rounded-md border p-3">
                      Room {room.roomNumber || index + 1}: {room.roomType}, ৳
                      {Number(room.rentAmount || 0).toLocaleString()} rent,
                      capacity {room.capacity}
                    </div>
                  ))}
                </div>
                {statusLabel && (
                  <div className="flex items-center gap-2 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs font-medium text-indigo-600 dark:text-indigo-300">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>{statusLabel}</span>
                  </div>
                )}
              </div>
            )}
            <div className="flex justify-between border-t pt-4">
              <Button
                variant="outline"
                disabled={step === 1 || saving}
                onClick={() => setStep((current) => current - 1)}
              >
                <ArrowLeft /> Back
              </Button>
              {step < 4 ? (
                <Button onClick={next}>
                  Next <ArrowRight />
                </Button>
              ) : (
                <Button disabled={saving} onClick={() => void submit()}>
                  {saving ? <Loader2 className="animate-spin" /> : <Check />}{" "}
                  {saving ? statusLabel || "Creating..." : "Create property"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
