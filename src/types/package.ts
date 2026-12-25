import { Document } from "mongodb";

export interface MenuItem {
  id: string;
  name: string;
  image?: string;
  description: string;
  category: string;
}

export interface CateringPackage extends Document {
  id: string;
  name: string;
  category: string;
  price: number;
  minGuests: number;
  description: string;
  image?: string;
  additionalInfo?: string;
  menuItems?: MenuItem[];
  status: "Active" | "Inactive";
  managerId?: string;
}