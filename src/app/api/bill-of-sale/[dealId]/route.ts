import { prisma } from "@/lib/prisma";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { formatMoneyFromCents } from "@/lib/money";

const DEALER = {
  name: "Omar's Auto",
  address: "3407 Burbank Boulevard, Burbank, CA 91505",
  phone: "818-445-2250",
  email: "nouralshaminc@gmail.com",
};

export async function GET(_req: Request, { params }: { params: Promise<{ dealId: string }> }) {
  const { dealId } = await params;

  const deal = await prisma.deal.findUnique({
    where: { id: dealId },
    include: { customer: true, vehicle: true },
  });

  if (!deal) return new Response("Not found", { status: 404 });

  const pdf = await PDFDocument.create();
  const page = pdf.addPage([612, 792]); // Letter
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const draw = (text: string, x: number, y: number, size = 11, isBold = false) => {
    page.drawText(text, { x, y, size, font: isBold ? bold : font });
  };

  let y = 760;
  draw("BILL OF SALE", 240, y, 18, true);
  y -= 28;

  draw(DEALER.name, 50, y, 12, true); y -= 16;
  draw(DEALER.address, 50, y); y -= 14;
  draw(`Phone: ${DEALER.phone}   Email: ${DEALER.email}`, 50, y); y -= 20;

  const soldDate = deal.soldDate ? deal.soldDate.toISOString().slice(0,10) : new Date().toISOString().slice(0,10);
  draw(`Date: ${soldDate}`, 50, y); y -= 18;

  draw("Seller (Dealer):", 50, y, 11, true);
  draw(DEALER.name, 170, y); y -= 16;

  draw("Buyer:", 50, y, 11, true);
  draw(deal.customer?.fullName || "__________________", 170, y); y -= 16;

  const buyerPhone = deal.customer?.phone || "";
  const buyerEmail = deal.customer?.email || "";
  const buyerAddress = deal.customer?.address || "";

  if (buyerPhone || buyerEmail) {
    draw(`Buyer Contact: ${[buyerPhone, buyerEmail].filter(Boolean).join(" • ")}`, 170, y);
    y -= 16;
  }
  if (buyerAddress) {
    draw(`Buyer Address: ${buyerAddress}`, 170, y);
    y -= 16;
  }

  y -= 10;
  draw("Vehicle Information", 50, y, 12, true); y -= 16;

  const v = deal.vehicle;
  const vehicleLine = v ? `${v.year} ${v.make} ${v.model}${v.trim ? " " + v.trim : ""}` : "—";
  draw(`Vehicle: ${vehicleLine}`, 50, y); y -= 14;
  draw(`VIN: ${v?.vin || "—"}`, 50, y); y -= 14;
  draw(`Mileage: ${v?.mileage != null ? v.mileage.toLocaleString() : "—"}`, 50, y); y -= 14;
  draw(`Title Status: ${v?.titleStatus || "—"}`, 50, y); y -= 14;
  draw(`Stock #: ${v?.stockNumber || "—"}`, 50, y); y -= 18;

  draw("Sale Details", 50, y, 12, true); y -= 16;

  draw(`Sale Price: ${deal.salePrice != null ? formatMoneyFromCents(deal.salePrice) : "—"}`, 50, y); y -= 14;
  draw(`Taxes: ${deal.taxes != null ? formatMoneyFromCents(deal.taxes) : "—"}`, 50, y); y -= 14;
  draw(`Fees: ${deal.fees != null ? formatMoneyFromCents(deal.fees) : "—"}`, 50, y); y -= 14;

  y -= 12;
  draw("Terms", 50, y, 12, true); y -= 16;

  const terms = [
    "Vehicle is sold AS-IS, with no warranties expressed or implied.",
    "Buyer is responsible for registration, taxes, and any state-required inspections unless otherwise stated.",
    "Buyer acknowledges receipt of the vehicle and all related documents at the time of sale.",
  ];

  for (const t of terms) {
    draw(`• ${t}`, 60, y);
    y -= 14;
  }

  y -= 28;
  draw("Seller Signature: ____________________________", 50, y); y -= 24;
  draw("Buyer Signature:  ____________________________", 50, y); y -= 24;

  const bytes = await pdf.save();

  return new Response(bytes, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="bill-of-sale-${dealId}.pdf"`,
    },
  });
}
