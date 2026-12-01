// Mirrors db/migrations. The migrations are the source of truth.
export type Studio = { id: number; slug: string; name: string; city: string };
export type Room = { id: number; studioId: number; name: string; hourlyRateCents: number; capacity: number };
export type Customer = { id: number; email: string; fullName: string };
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';
export type Booking = {
  id: number;
  roomId: number;
  customerId: number;
  startsAt: string;
  hours: number;
  status: BookingStatus;
};
