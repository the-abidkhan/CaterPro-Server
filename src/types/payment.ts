
import { Document } from "mongodb";

export interface Payment extends Document {
  id: string;
  bookingId: string;
  customer: string;
  event: string;
  date: string;
  amount: number;
  method: string;
  status: "Paid" | "Pending" | "Failed" | "Refunded";
  createdAt: Date;
}
