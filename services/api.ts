import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Layout, Reservation } from '@/types';

// ----------------------
// Mock data
// ----------------------
const mockLayout: Layout = {
  id: '1',
  name: 'Main Floor',
  tables: [
    {
      id: '1',
      name: 'Table 1',
      status: 'Available',
      capacity: 4,
      width: 80,
      height: 80,
      rotation: 0,
      x: 100,
      y: 100,
      zIndex: 1,
    },
    {
      id: '2',
      name: 'Table 2',
      status: 'Occupied',
      capacity: 2,
      width: 60,
      height: 60,
      rotation: 0,
      x: 250,
      y: 100,
      zIndex: 1,
    },
    {
      id: '3',
      name: 'Table 3',
      status: 'Reserved',
      capacity: 6,
      width: 120,
      height: 80,
      rotation: 0,
      x: 100,
      y: 250,
      zIndex: 1,
    },
    {
      id: '4',
      name: 'Table 4',
      status: 'Cleaning',
      capacity: 4,
      width: 80,
      height: 80,
      rotation: 45,
      x: 400,
      y: 150,
      zIndex: 1,
    },
    {
      id: '5',
      name: 'VIP 1',
      status: 'Available',
      capacity: 8,
      width: 140,
      height: 100,
      rotation: 0,
      x: 600,
      y: 200,
      zIndex: 1,
    },
  ],
  structuralElements: [
    {
      id: 's1',
      type: 'Door',
      name: 'Main Entrance',
      x: 50,
      y: 50,
      width: 80,
      height: 20,
      rotation: 0,
      zIndex: 0,
    },
    {
      id: 's2',
      type: 'Kitchen',
      name: 'Kitchen',
      x: 800,
      y: 50,
      width: 200,
      height: 150,
      rotation: 0,
      zIndex: 0,
    },
    {
      id: 's3',
      type: 'Bar',
      name: 'Bar Counter',
      x: 800,
      y: 250,
      width: 150,
      height: 60,
      rotation: 0,
      zIndex: 0,
    },
    {
      id: 's4',
      type: 'Washroom',
      name: 'Restroom',
      x: 50,
      y: 350,
      width: 80,
      height: 80,
      rotation: 0,
      zIndex: 0,
    },
  ],
  updatedAt: new Date().toISOString(),
};

const mockReservations: Reservation[] = [
  {
    id: '1',
    guestName: 'John Smith',
    partySize: 4,
    startTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour from now
    endTime: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(), // 3 hours from now
    status: 'confirmed',
    tableId: '1',
    notes: 'Anniversary dinner',
    contactInfo: 'john@example.com',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    guestName: 'Alice Johnson',
    partySize: 2,
    startTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
    status: 'pending',
    notes: 'Window seat preferred',
    contactInfo: 'alice@example.com',
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    guestName: 'Bob Wilson',
    partySize: 6,
    startTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 min ago
    endTime: new Date(Date.now() + 90 * 60 * 1000).toISOString(), // 1.5 hours from now
    status: 'checked-in',
    tableId: '3',
    createdAt: new Date().toISOString(),
  },
];

// ----------------------
// Utils
// ----------------------
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// ----------------------
// API functions (mocked)
// ----------------------
async function fetchLayout(): Promise<Layout> {
  await delay(300);
  return mockLayout;
}

async function saveLayout(layout: Layout): Promise<Layout> {
  await delay(500);
  return { ...layout, updatedAt: new Date().toISOString() };
}

async function fetchReservations(date?: string): Promise<Reservation[]> {
  await delay(200);
  return mockReservations;
}

async function createReservation(
  reservation: Omit<Reservation, 'id' | 'createdAt'>
): Promise<Reservation> {
  await delay(300);
  return {
    ...reservation,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
}

async function updateReservation(
  id: string,
  updates: Partial<Reservation>
): Promise<Reservation> {
  await delay(200);
  const existing = mockReservations.find((r) => r.id === id);
  if (!existing) throw new Error('Reservation not found');
  return { ...existing, ...updates };
}

async function assignReservation(
  reservationId: string,
  tableId: string
): Promise<Reservation> {
  await delay(300);
  return updateReservation(reservationId, { tableId });
}

// ----------------------
// React Query hooks
// ----------------------
export function useLayout() {
  return useQuery({
    queryKey: ['layout'],
    queryFn: fetchLayout,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useSaveLayout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveLayout,
    onSuccess: (data) => {
      queryClient.setQueryData(['layout'], data);
    },
  });
}

export function useReservations(date?: string) {
  return useQuery({
    queryKey: ['reservations', date],
    queryFn: () => fetchReservations(date),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useCreateReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createReservation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
    },
  });
}

export function useUpdateReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      updates,
    }: {
      id: string;
      updates: Partial<Reservation>;
    }) => updateReservation(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
    },
  });
}

export function useAssignReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      reservationId,
      tableId,
    }: {
      reservationId: string;
      tableId: string;
    }) => assignReservation(reservationId, tableId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
    },
  });
}
