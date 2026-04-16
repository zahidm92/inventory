import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";

const CreateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  sku: z.string().optional(),
  quantity: z
    .number({ invalid_type_error: "Quantity must be a number" })
    .int("Quantity must be a whole number")
    .min(0, "Quantity cannot be negative"),
});

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";

  const products = await prisma.product.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q } },
            { sku: { contains: q } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(products);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = CreateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { errors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const { name, sku, quantity } = parsed.data;
  const cleanName = name.trim();
  const cleanSku = sku?.trim() || null;

  if (cleanSku) {
    const existingProduct = await prisma.product.findFirst({
      where: { sku: cleanSku },
    });

    if (existingProduct) {
      const updatedProduct = await prisma.product.update({
        where: { id: existingProduct.id },
        data: { quantity: existingProduct.quantity + quantity },
      });
      return NextResponse.json(updatedProduct, { status: 200 });
    }
  }

  const product = await prisma.product.create({
    data: {
      id: uuidv4(),
      name: cleanName,
      sku: cleanSku,
      quantity,
    },
  });

  return NextResponse.json(product, { status: 201 });
}
