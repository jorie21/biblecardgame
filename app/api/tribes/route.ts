import { NextResponse } from "next/server";

import tribeSets from "@/data/tribes.json";

export function GET() {
  return NextResponse.json(tribeSets);
}
