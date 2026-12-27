import type {
  AccommodationTier,
  AdminUpdateInput,
  InquiryInput,
  InquiryStatus,
  PreferredContact,
  ReplyChannel,
  TransportType,
  TravelerType,
} from "../validation";
import type { Currency } from "../currency";

export interface InquiryRecord {
  id: number;
  referenceCode: string;
  travelerType: TravelerType;
  fullName: string;
  email: string;
  phoneWhatsapp: string;
  country: string;
  preferredContact: PreferredContact;
  tourSlug: string | null;
  tourTitle: string | null;
  arrivalDate: string | null;
  departureDate: string | null;
  flexibleMonth: string | null;
  adults: number;
  children: number;
  pickupLocation: string;
  accommodationTier: AccommodationTier;
  transportType: TransportType;
  destinations: string[];
  budgetRange: string;
  currency: Currency;
  specialRequests: string | null;
  status: InquiryStatus;
  quotedAmount: string | null;
  adminNotes: string | null;
  sourcePage: string | null;
  createdAt: string;
  updatedAt: string;
  replyCount?: number;
}

export interface InquiryReplyRecord {
  id: number;
  inquiryId: number;
  channel: ReplyChannel;
  message: string;
  quotedAmount: string | null;
  sentViaApi: boolean;
  adminEmail: string;
  createdAt: string;
}

export interface InquiryDetail extends InquiryRecord {
  replies: InquiryReplyRecord[];
}

export interface InquiryListFilters {
  search?: string;
  status?: InquiryStatus | "all";
  travelerType?: TravelerType | "all";
  limit?: number;
}

export interface InquiryStats {
  total: number;
  newCount: number;
  inReviewCount: number;
  quotedCount: number;
  confirmedCount: number;
  closedCount: number;
  foreignCount: number;
  localCount: number;
}

export interface AddReplyPayload {
  channel: ReplyChannel;
  message: string;
  quotedAmount: string | null;
  sentViaApi: boolean;
  adminEmail: string;
  newStatus?: InquiryStatus;
}

export interface InquiryRepository {
  create(input: Omit<InquiryInput, "company_website">): Promise<InquiryRecord>;
  list(filters?: InquiryListFilters): Promise<InquiryRecord[]>;
  getById(id: number): Promise<InquiryDetail | null>;
  update(id: number, patch: AdminUpdateInput): Promise<InquiryRecord | null>;
  addReply(id: number, payload: AddReplyPayload): Promise<InquiryReplyRecord | null>;
  delete(id: number): Promise<boolean>;
  getStats(): Promise<InquiryStats>;
}
