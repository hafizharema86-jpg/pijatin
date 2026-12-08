import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const FALLBACK_SERVICES = [
  {
    id: "1",
    title: "Full Body Massage",
    desc: "Pijat di seluruh bagian tubuh... Lihat selengkapnya",
    fullDesc: "Pijat relaksasi menyeluruh dari kepala hingga ujung kaki dengan minyak aromaterapi pilihan untuk melepas lelah, meredakan ketegangan otot, dan melancarkan peredaran darah.",
    price: 100000,
    formattedPrice: "Rp100.000",
    priceDisplay: "IDR 100k/60menit",
    duration: "60menit",
    imgUrl: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "2",
    title: "Hot Stone Massage",
    desc: "Nikmati sensasi hangat yang... Lihat selengkapnya",
    fullDesc: "Terapi pijat menggunakan batu basal vulkanik hangat yang ditempatkan pada titik-titik energi tubuh untuk meredakan nyeri mendalam dan memberikan ketenangan batin.",
    price: 150000,
    formattedPrice: "Rp150.000",
    priceDisplay: "IDR 150k/60menit",
    duration: "60menit",
    imgUrl: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "3",
    title: "Thai Massage",
    desc: "Berasal dari tradisi kuno di Thailand... Lihat selengkapnya",
    fullDesc: "Teknik pijat tradisional khas Thailand yang menggabungkan peregangan pasif dan tekanan terarah pada jalur energi untuk meningkatkan fleksibilitas dan vitalitas tubuh.",
    price: 150000,
    formattedPrice: "Rp150.000",
    priceDisplay: "IDR 150k/60menit",
    duration: "60menit",
    imgUrl: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "4",
    title: "Traditional Massage",
    desc: "Kami menghormati warisan budaya pijat kuno... Lihat selengkapnya",
    fullDesc: "Warisan pijat nusantara dengan teknik urut dan pijat berirama yang efektif untuk mengatasi pegal linu, masuk angin, dan mengembalikan kesegaran alami tubuh.",
    price: 150000,
    formattedPrice: "Rp150.000",
    priceDisplay: "IDR 150k/60menit",
    duration: "60menit",
    imgUrl: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "5",
    title: "Deep Tissue Massage",
    desc: "Teknik yang kuat ini fokus pada... Lihat selengkapnya",
    fullDesc: "Pijatan dengan tekanan intensif yang menargetkan lapisan otot terdalam dan jaringan ikat untuk memulihkan otot yang tegang kronis akibat aktivitas berat.",
    price: 150000,
    formattedPrice: "Rp150.000",
    priceDisplay: "IDR 150k/60menit",
    duration: "60menit",
    imgUrl: "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "6",
    title: "Swedish Massage",
    desc: "Kami menawarkan kombinasi yang sempurna... Lihat selengkapnya",
    fullDesc: "Kombinasi gerakan usapan lembut, remasan, dan gesekan ritmis yang bertujuan untuk meningkatkan sirkulasi oksigen dalam darah dan merilekskan seluruh sistem syaraf.",
    price: 150000,
    formattedPrice: "Rp150.000",
    priceDisplay: "IDR 150k/60menit",
    duration: "60menit",
    imgUrl: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80",
  },
];

export async function GET() {
  try {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    });

    if (services && services.length > 0) {
      return NextResponse.json({
        success: true,
        data: services.map((s: any) => ({
          ...s,
          formattedPrice: `Rp${s.price.toLocaleString("id-ID")}`,
          priceDisplay: `IDR ${s.price / 1000}k/${s.duration}`,
        })),
      });
    }
  } catch (error) {
    console.warn("Database not accessible, returning fallback services:", error);
  }

  return NextResponse.json({
    success: true,
    data: FALLBACK_SERVICES,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const service = await prisma.service.create({
      data: {
        title: body.title,
        desc: body.desc,
        fullDesc: body.fullDesc,
        price: Number(body.price),
        duration: body.duration || "60menit",
        imgUrl: body.imgUrl,
      },
    });

    return NextResponse.json({ success: true, data: service }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "Failed to create service" },
      { status: 500 }
    );
  }
}
