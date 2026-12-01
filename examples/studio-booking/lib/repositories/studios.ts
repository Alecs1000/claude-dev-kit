import { db } from '@/lib/db.ts';
import type { Room, Studio } from '@/lib/types.ts';

export function listStudios(): Studio[] {
  return [...db.studios].sort((a, b) => a.name.localeCompare(b.name));
}

export function getStudio(id: number): Studio | undefined {
  return db.studios.find((s) => s.id === id);
}

export function roomsOf(studioId: number): Room[] {
  return db.rooms.filter((r) => r.studioId === studioId);
}
