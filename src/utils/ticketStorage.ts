
import AsyncStorage from "@react-native-async-storage/async-storage";

export type CheckInStatus = "not_checked_in" | "checked_in";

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

  // Status tiket Customer, tidak diubah oleh proses check-in.
  status: "upcoming" | "past";

  // Status validasi Staff.
  checkInStatus?: CheckInStatus;
  checkedInAt?: string;
  checkedInBy?: string;

  purchasedAt: string;
  paymentMethod?: string;
  qrCode: string;
};

export type TicketLookupResult =
  | {
      status: "not_found";
    }
  | {
      status: "ready";
      ticket: StoredTicket;
    }
  | {
      status: "already_checked_in";
      ticket: StoredTicket;
    };

export type CheckInResult =
  | {
      status: "success";
      ticket: StoredTicket;
    }
  | {
      status: "not_found";
    }
  | {
      status: "already_checked_in";
      ticket: StoredTicket;
    };

// Riwayat pemeriksaan tiket Staff.
export type ScanStatus = "Valid" | "Invalid" | "Already Used";

export type ScanRecord = {
  id: string;
  code: string;
  event: string;
  category: string;
  gate: string;
  timestamp: string;
  status: ScanStatus;
};

export type NewScanRecord = {
  code: string;
  status: ScanStatus;
  event?: string;
  category?: string;
  gate?: string;
};

const STORAGE_KEY = "klikkpas_purchased_tickets";
const SCAN_HISTORY_KEY = "klikkpas_scan_history";
const MAX_SCAN_RECORDS = 500;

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

    checkInStatus:
      ticket.checkInStatus === "checked_in"
        ? "checked_in"
        : "not_checked_in",

    checkedInAt: ticket.checkedInAt,
    checkedInBy: ticket.checkedInBy,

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

/**
 * Mencari tiket menggunakan Ticket ID atau QR Code.
 * QR Code KlikkPas memiliki format:
 * KLIKKPAS|TRANSACTION_ID|TICKET_ID
 */
export async function findTicketByCode(
  inputCode: string
): Promise<TicketLookupResult> {
  const code = inputCode.trim();

  if (!code) {
    return { status: "not_found" };
  }

  const tickets = await getTickets();
  const normalizedCode = code.toLowerCase();

  const ticketIdFromQr = code.includes("|")
    ? code.split("|").pop()?.trim().toLowerCase()
    : null;

  const ticket = tickets.find((item) => {
    return (
      item.id.toLowerCase() === normalizedCode ||
      item.qrCode.toLowerCase() === normalizedCode ||
      (ticketIdFromQr !== null &&
        item.id.toLowerCase() === ticketIdFromQr)
    );
  });

  if (!ticket) {
    return { status: "not_found" };
  }

  if (ticket.checkInStatus === "checked_in") {
    return {
      status: "already_checked_in",
      ticket,
    };
  }

  return {
    status: "ready",
    ticket,
  };
}

/**
 * Melakukan check-in pada satu tiket.
 * Tiket yang sudah pernah check-in tidak bisa digunakan kembali.
 */
export async function checkInTicket(
  inputCode: string,
  checkedInBy?: string
): Promise<CheckInResult> {
  const code = inputCode.trim();

  if (!code) {
    return { status: "not_found" };
  }

  const tickets = await getTickets();
  const normalizedCode = code.toLowerCase();

  const ticketIdFromQr = code.includes("|")
    ? code.split("|").pop()?.trim().toLowerCase()
    : null;

  const ticketIndex = tickets.findIndex((item) => {
    return (
      item.id.toLowerCase() === normalizedCode ||
      item.qrCode.toLowerCase() === normalizedCode ||
      (ticketIdFromQr !== null &&
        item.id.toLowerCase() === ticketIdFromQr)
    );
  });

  if (ticketIndex === -1) {
    return { status: "not_found" };
  }

  const ticket = tickets[ticketIndex];

  if (ticket.checkInStatus === "checked_in") {
    return {
      status: "already_checked_in",
      ticket,
    };
  }

  const updatedTicket: StoredTicket = {
    ...ticket,
    checkInStatus: "checked_in",
    checkedInAt: new Date().toISOString(),
    checkedInBy: checkedInBy || "Staff",
  };

  tickets[ticketIndex] = updatedTicket;

  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(tickets)
  );

  return {
    status: "success",
    ticket: updatedTicket,
  };
}

/**
 * Mengambil seluruh riwayat scan.
 * Data terbaru berada di urutan paling atas.
 */
export async function getScanHistory(): Promise<ScanRecord[]> {
  try {
    const data = await AsyncStorage.getItem(SCAN_HISTORY_KEY);

    if (!data) return [];

    const parsed = JSON.parse(data);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (record): record is ScanRecord =>
        record &&
        typeof record.id === "string" &&
        typeof record.code === "string" &&
        typeof record.timestamp === "string" &&
        ["Valid", "Invalid", "Already Used"].includes(record.status)
    );
  } catch (error) {
    console.error("Failed to load scan history:", error);
    return [];
  }
}

/**
 * Menyimpan satu aktivitas pemeriksaan tiket.
 */
export async function recordScanHistory(
  record: NewScanRecord
): Promise<void> {
  try {
    const existingRecords = await getScanHistory();

    const newRecord: ScanRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      code: record.code.trim(),
      event: record.event || "Unknown Event",
      category: record.category || "—",
      gate: record.gate || "—",
      timestamp: new Date().toISOString(),
      status: record.status,
    };

    const updatedRecords = [
      newRecord,
      ...existingRecords,
    ].slice(0, MAX_SCAN_RECORDS);

    await AsyncStorage.setItem(
      SCAN_HISTORY_KEY,
      JSON.stringify(updatedRecords)
    );
  } catch (error) {
    console.error("Failed to save scan history:", error);
  }
}