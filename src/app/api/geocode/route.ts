import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");

  if (!lat || !lon) {
    return NextResponse.json(
      { success: false, message: "Latitude dan Longitude diperlukan" },
      { status: 400 }
    );
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "PijatinApp/1.0 (admin@pijat.in)",
        "Accept-Language": "id, en",
      },
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      throw new Error(`Nominatim error status ${res.status}`);
    }

    const data = await res.json();
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("Geocoding API error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Gagal geocode" },
      { status: 500 }
    );
  }
}
