
import { Document } from "mongodb";

export interface Booking extends Document {
  id: string;
  customer: string;
  event: string;
  package: string;
  managerId?: string;
  date: string;
  location: string;
  guests: number;
  specialRequirements?: string;
  amount: number;

  status: "Pending" | "Confirmed" | "Rejected" | "Cancelled";

  eventStatus?:
    | "Confirmed"
    | "Preparation"
    | "In Progress"
    | "Completed";

  paymentStatus?: "Unpaid" | "Processing" | "Paid";

  checkoutRequestId?: string;
  checkoutSessionId?: string;
  paymentSessionId?: string;

  createdAt: Date;
}
