
import AsyncStorage from "@react-native-async-storage/async-storage";

export type StoredTicket = {
  id: string;
  eventId: string;
  orderId?: string;
  title: string;
  artist: string;
  category: string;
  ticketCategory?: string;
  date: string;
  location: string;
  price: string;
  poster: string;
  status: "upcoming" | "past";
  purchasedAt: string;
  paymentMethod?: string;
  qrCode: string;
};

const STORAGE_KEY = "klikkpas_purchased_tickets";

function createLegacyQrCode(ticketId: string) {
  return `KLIKKPAS|LEGACY|${ticketId}`;
}

function normalizeTicket(
  ticket: Partial<StoredTicket>
): StoredTicket | null {
  if (!ticket.id) return null;

  return {
    id: ticket.id,
    eventId: ticket.eventId || "unknown",
    orderId: ticket.orderId,
    title: ticket.title || "Untitled Event",
    artist: ticket.artist || "Unknown Artist",
    category: ticket.category || "",
    ticketCategory: ticket.ticketCategory || "Regular",
    date: ticket.date || "",
    location: ticket.location || "",
    price: ticket.price || "Rp0",
    poster: ticket.poster || "",
    status: ticket.status === "past" ? "past" : "upcoming",
    purchasedAt: ticket.purchasedAt || new Date().toISOString(),
    paymentMethod: ticket.paymentMethod,
    qrCode: ticket.qrCode || createLegacyQrCode(ticket.id),
  };
}

export async function getTickets(): Promise<StoredTicket[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);

    if (!data) return [];

    const parsed = JSON.parse(data);

    if (!Array.isArray(parsed)) return [];

    return parsed
      .map((ticket) => normalizeTicket(ticket))
      .filter((ticket): ticket is StoredTicket => ticket !== null);
  } catch (error) {
    console.error("Failed to load tickets:", error);
    return [];
  }
}

export async function saveTickets(
  newTickets: StoredTicket[]
): Promise<void> {
  if (newTickets.length === 0) return;

  const existingTickets = await getTickets();

  // Cegah duplikasi berdasarkan Ticket ID.
  const existingTicketIds = new Set(
    existingTickets.map((ticket) => ticket.id)
  );

  const incomingTicketIds = new Set<string>();

  const uniqueNewTickets = newTickets.filter((ticket) => {
    if (
      existingTicketIds.has(ticket.id) ||
      incomingTicketIds.has(ticket.id)
    ) {
      return false;
    }

    incomingTicketIds.add(ticket.id);
    return true;
  });

  if (uniqueNewTickets.length === 0) return;

  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([...uniqueNewTickets, ...existingTickets])
  );
}

export async function saveTicket(
  ticket: StoredTicket
): Promise<void> {
  await saveTickets([ticket]);
}
