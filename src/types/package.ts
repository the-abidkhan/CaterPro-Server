import { Document } from "mongodb";

export interface CateringPackage extends Document {
  id: string;
  name: string;
  category: string;
  price: number;
  minGuests: number;
  description: string;
  status: "Active" | "Inactive";
  managerId?: string;
}