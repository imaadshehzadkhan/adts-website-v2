import type { Metadata } from "next";
import FloatingNav from "@/components/navigation/FloatingNav";
import Products from "@/components/products/Products";
import SiteFooter from "@/components/footer/SiteFooter";

export const metadata: Metadata = {
  title: "Products — ADTS Technologies",
  description: "ADTENZ school management with RFID attendance, and the Kashmiri Marsiya app — products built by ADTS Technologies.",
};

export default function ProductsPage() {
  return (
    <>
      <FloatingNav />
      <Products />
      <SiteFooter />
    </>
  );
}
