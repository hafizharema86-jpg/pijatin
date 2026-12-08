import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding initial data for Pijat.In...");

  // Seed default services
  const services = [
    {
      id: "srv-1",
      title: "Full Body Massage",
      desc: "Pijat di seluruh bagian tubuh... Lihat selengkapnya",
      fullDesc: "Pijat relaksasi menyeluruh dari kepala hingga ujung kaki dengan minyak aromaterapi pilihan untuk melepas lelah, meredakan ketegangan otot, dan melancarkan peredaran darah.",
      price: 100000,
      duration: "60menit",
      imgUrl: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "srv-2",
      title: "Hot Stone Massage",
      desc: "Nikmati sensasi hangat yang... Lihat selengkapnya",
      fullDesc: "Terapi pijat menggunakan batu basal vulkanik hangat yang ditempatkan pada titik-titik energi tubuh untuk meredakan nyeri mendalam dan memberikan ketenangan batin.",
      price: 150000,
      duration: "60menit",
      imgUrl: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "srv-3",
      title: "Thai Massage",
      desc: "Berasal dari tradisi kuno di Thailand... Lihat selengkapnya",
      fullDesc: "Teknik pijat tradisional khas Thailand yang menggabungkan peregangan pasif dan tekanan terarah pada jalur energi untuk meningkatkan fleksibilitas dan vitalitas tubuh.",
      price: 150000,
      duration: "60menit",
      imgUrl: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "srv-4",
      title: "Traditional Massage",
      desc: "Kami menghormati warisan budaya pijat kuno... Lihat selengkapnya",
      fullDesc: "Warisan pijat nusantara dengan teknik urut dan pijat berirama yang efektif untuk mengatasi pegal linu, masuk angin, dan mengembalikan kesegaran alami tubuh.",
      price: 150000,
      duration: "60menit",
      imgUrl: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "srv-5",
      title: "Deep Tissue Massage",
      desc: "Teknik yang kuat ini fokus pada... Lihat selengkapnya",
      fullDesc: "Pijatan dengan tekanan intensif yang menargetkan lapisan otot terdalam dan jaringan ikat untuk memulihkan otot yang tegang kronis akibat aktivitas berat.",
      price: 150000,
      duration: "60menit",
      imgUrl: "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "srv-6",
      title: "Swedish Massage",
      desc: "Kami menawarkan kombinasi yang sempurna... Lihat selengkapnya",
      fullDesc: "Kombinasi gerakan usapan lembut, remasan, dan gesekan ritmis yang bertujuan untuk meningkatkan sirkulasi oksigen dalam darah dan merilekskan seluruh sistem syaraf.",
      price: 150000,
      duration: "60menit",
      imgUrl: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80",
    },
  ];

  for (const s of services) {
    await prisma.service.upsert({
      where: { id: s.id },
      update: s,
      create: s,
    });
  }

  // Seed default user
  const user = await prisma.user.upsert({
    where: { email: "mshadows@gmail.com" },
    update: {},
    create: {
      id: "AV05798",
      name: "Matt Shadows",
      email: "mshadows@gmail.com",
      password: "password123",
      phone: "081234567890",
      nik: "3107198131071981",
      gender: "Laki-Laki",
      role: "CUSTOMER",
      addresses: {
        create: {
          label: "Alamat (Utama)",
          isPrimary: true,
          provinsi: "Daerah Istimewa Yogyakarta",
          kabupaten: "Bantul",
          kecamatan: "Banguntapan",
          detail: "Gang cabe raya no 45 RT 04/RW 02 Wonocatur, Banguntapan, Bantul, D.I Yogyakarta 55198",
        },
      },
      orders: {
        create: [
          {
            id: "P313245",
            therapistName: "Terapis Mita",
            therapistGender: "Perempuan",
            status: "Selesai",
            totalAmount: 150000,
            paymentMethod: "BCA Virtual Account",
            paymentStatus: "LUNAS",
            scheduledDate: "08/10/2021",
            scheduledTime: "14:00 WIB",
            addressDetail: "Gang cabe raya no 45 RT 04/RW 02 Wonocatur, Banguntapan, Bantul, D.I Yogyakarta",
            items: {
              create: {
                title: "Traditional Massage + Kerokan",
                therapistGender: "Perempuan",
                duration: "60menit",
                price: 150000,
                quantity: 1,
                imgUrl: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=600&q=80",
              },
            },
          },
          {
            id: "P552245",
            therapistName: "Terapis Mita",
            therapistGender: "Perempuan",
            status: "Selesai",
            totalAmount: 150000,
            paymentMethod: "QRIS",
            paymentStatus: "LUNAS",
            scheduledDate: "24/09/2021",
            scheduledTime: "10:30 WIB",
            addressDetail: "Gang cabe raya no 45 RT 04/RW 02 Wonocatur, Banguntapan, Bantul, D.I Yogyakarta",
            items: {
              create: {
                title: "Hot Stone Massage",
                therapistGender: "Perempuan",
                duration: "60menit",
                price: 150000,
                quantity: 1,
                imgUrl: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=600&q=80",
              },
            },
          },
        ],
      },
    },
  });

  console.log("Seeding completed successfully for user:", user.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

