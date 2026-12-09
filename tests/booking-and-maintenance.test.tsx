import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApplication, getMyApplications } from "@/api/applications.api";
import { getRoomById } from "@/api/properties.api";
import {
  createMaintenanceRequest,
  getMaintenanceRequests,
} from "@/api/viewings.api";
import TenantMaintenancePage from "@/app/dashboard/tenant/maintenance/page";
import { RoomApplicationDialog } from "@/components/room/room-application-dialog";
import type { Application, PropertyDetails, Room } from "@/interfaces";
import { useAuth } from "@/providers/auth.provider";

const mockInvalidateQueries = vi.fn();

vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({
    invalidateQueries: mockInvalidateQueries,
  }),
}));

vi.mock("@/providers/auth.provider", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/api/applications.api", () => ({
  createApplication: vi.fn(),
  getMyApplications: vi.fn(),
}));

vi.mock("@/api/properties.api", () => ({
  getRoomById: vi.fn(),
}));

vi.mock("@/api/viewings.api", () => ({
  createMaintenanceRequest: vi.fn(),
  getMaintenanceRequests: vi.fn(),
}));

const sampleRoom: Room = {
  id: "room-101",
  propertyId: "prop-1",
  roomNumber: "101",
  roomType: "Single Studio",
  capacity: 1,
  rentAmount: 14000,
  securityDeposit: 14000,
  availableFrom: null,
  availableTo: null,
  isAvailable: true,
  description: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  deletedAt: null,
};

const sampleProperty: PropertyDetails = {
  id: "prop-1",
  ownerId: "owner-1",
  title: "Banani Sunlit Studio",
  description: "Bright studio near Kemal Ataturk Ave",
  address: "Road 11, Banani",
  city: "Dhaka",
  state: "Dhaka",
  country: "Bangladesh",
  zipCode: "1213",
  propertyType: "STUDIO",
  amenities: ["Wi-Fi"],
  isActive: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  deletedAt: null,
  owner: {
    id: "owner-1",
    fullName: "Karim Host",
  },
  rooms: [sampleRoom],
};

describe("RoomApplicationDialog and TenantMaintenancePage", () => {
  beforeEach(() => {
    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: "tenant-1",
        fullName: "Sara Tenant",
        email: "sara@example.com",
        passwordHash: null,
        googleId: null,
        phone: null,
        profileImage: null,
        provider: "CREDENTIAL",
        role: "TENANT",
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
        deletedAt: null,
      },
      role: "TENANT",
      token: null,
      isAuthenticated: true,
      isLoading: false,
      login: vi.fn(),
      logout: vi.fn().mockResolvedValue(undefined),
      refreshUser: vi.fn().mockResolvedValue(undefined),
      refresh: vi.fn().mockResolvedValue(undefined),
      setUser: vi.fn(),
    });
  });

  describe("RoomApplicationDialog", () => {
    it("renders server error message and does NOT show a fake Submitted! state when createApplication returns success: false", async () => {
      vi.mocked(createApplication).mockResolvedValueOnce({
        success: false,
        message: "Room is no longer available",
        data: null as never,
      });

      const user = userEvent.setup();
      render(
        <RoomApplicationDialog
          property={sampleProperty}
          selectedRoom={sampleRoom}
          isOpen={true}
          onClose={vi.fn()}
        />,
      );

      const dateInput = screen.getByLabelText(/expected move-in date/i);
      fireEvent.change(dateInput, { target: { value: "2026-08-01" } });

      await user.click(
        screen.getByRole("button", { name: /submit application/i }),
      );

      expect(
        await screen.findByText("Room is no longer available"),
      ).toBeInTheDocument();
      expect(screen.queryByText(/submitted!/i)).not.toBeInTheDocument();
    });

    it("renders error message and does NOT show Submitted! state when createApplication rejects with an Error", async () => {
      vi.mocked(createApplication).mockRejectedValueOnce(
        new Error("Network connection failed"),
      );

      const user = userEvent.setup();
      render(
        <RoomApplicationDialog
          property={sampleProperty}
          selectedRoom={sampleRoom}
          isOpen={true}
          onClose={vi.fn()}
        />,
      );

      const dateInput = screen.getByLabelText(/expected move-in date/i);
      fireEvent.change(dateInput, { target: { value: "2026-08-01" } });

      await user.click(
        screen.getByRole("button", { name: /submit application/i }),
      );

      expect(
        await screen.findByText("Network connection failed"),
      ).toBeInTheDocument();
      expect(screen.queryByText(/submitted!/i)).not.toBeInTheDocument();
    });

    it("shows Application Submitted! success state when createApplication succeeds", async () => {
      vi.mocked(createApplication).mockResolvedValueOnce({
        success: true,
        message: "Application created",
        data: {
          id: "app-1",
          tenantId: "tenant-1",
          roomId: sampleRoom.id,
          status: "PENDING",
          moveInDate: "2026-08-01",
          moveOutDate: null,
          message: "Duration: 6 months.",
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
          deletedAt: null,
        },
      });

      const user = userEvent.setup();
      render(
        <RoomApplicationDialog
          property={sampleProperty}
          selectedRoom={sampleRoom}
          isOpen={true}
          onClose={vi.fn()}
        />,
      );

      const dateInput = screen.getByLabelText(/expected move-in date/i);
      fireEvent.change(dateInput, { target: { value: "2026-08-01" } });

      await user.click(
        screen.getByRole("button", { name: /submit application/i }),
      );

      expect(
        await screen.findByText("Application Submitted!"),
      ).toBeInTheDocument();
      expect(mockInvalidateQueries).toHaveBeenCalledWith({
        queryKey: ["tenant", "applications"],
      });
    });
  });

  describe("TenantMaintenancePage", () => {
    it("renders submit button with type='submit' and invokes createMaintenanceRequest on form submission", async () => {
      const approvedApp: Application = {
        id: "app-approved-1",
        tenantId: "tenant-1",
        roomId: sampleRoom.id,
        status: "APPROVED",
        moveInDate: "2026-05-01",
        moveOutDate: null,
        message: null,
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
        deletedAt: null,
      };

      vi.mocked(getMyApplications).mockResolvedValueOnce({
        success: true,
        message: "Loaded",
        data: {
          items: [approvedApp],
          pagination: { page: 1, limit: 10, total: 1, pages: 1 },
        },
      });
      vi.mocked(getMaintenanceRequests).mockResolvedValueOnce({
        success: true,
        message: "Loaded",
        data: {
          items: [],
          pagination: { page: 1, limit: 10, total: 0, pages: 1 },
        },
      });
      vi.mocked(getRoomById).mockResolvedValueOnce({
        success: true,
        message: "Loaded",
        data: sampleRoom,
      });
      vi.mocked(createMaintenanceRequest).mockResolvedValueOnce({
        success: true,
        message: "Created",
        data: {
          id: "maint-1",
          roomId: sampleRoom.id,
          tenantId: "tenant-1",
          title: "Leaking bathroom faucet",
          description: "Water drips continuously under the sink.",
          status: "SUBMITTED",
          priority: "HIGH",
          assignedTo: null,
          resolvedAt: null,
          createdAt: "2026-02-01T00:00:00.000Z",
          updatedAt: "2026-02-01T00:00:00.000Z",
        },
      });

      const user = userEvent.setup();
      render(<TenantMaintenancePage />);

      const submitButton = await screen.findByRole("button", {
        name: /submit request/i,
      });
      expect(submitButton).toHaveAttribute("type", "submit");

      await user.selectOptions(screen.getByLabelText(/priority/i), "HIGH");
      await user.type(
        screen.getByLabelText(/title/i),
        "Leaking bathroom faucet",
      );
      await user.type(
        screen.getByLabelText(/description/i),
        "Water drips continuously under the sink.",
      );

      await user.click(submitButton);

      await waitFor(() => {
        expect(createMaintenanceRequest).toHaveBeenCalledWith(sampleRoom.id, {
          title: "Leaking bathroom faucet",
          description: "Water drips continuously under the sink.",
          priority: "HIGH",
        });
      });

      expect(
        await screen.findByText("Leaking bathroom faucet"),
      ).toBeInTheDocument();
    });
  });
});
