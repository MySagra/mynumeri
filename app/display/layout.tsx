import { Metadata } from "next";

export default function DisplayLayout({ children }: { children: React.ReactNode }) {
  return children;
}

export const metadata: Metadata = {
  title: "MyDisplay",
  description: "Display pubblico dei numeri degli ordini",
};
