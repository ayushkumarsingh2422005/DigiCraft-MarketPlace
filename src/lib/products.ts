import { connectToDB } from "@/lib/db/mongoose";
import type { Product as ProductType } from "@/lib/types";
import { Category } from "@/schemas/Category";
import { Product } from "@/schemas/Product";
import { Types } from "mongoose";

// Ensure Category is registered before Product.populate("categories") runs
// (Next.js serverless bundles can omit models that are only referenced by name).
void Category;

function toClientProduct(doc: {
    toObject: () => Record<string, unknown>;
}): ProductType {
    const plain = doc.toObject();
    const categories = plain.categories as
        | { _id?: Types.ObjectId | string; name?: string; slug?: string }[]
        | undefined;
    const primaryCategory =
        categories?.[0]?.name || (plain.category as string) || "";

    return JSON.parse(
        JSON.stringify({
            ...plain,
            category: primaryCategory,
        })
    ) as ProductType;
}

/** Resolve a marketplace product by SEO slug or MongoDB ObjectId. */
export async function getProductBySlugOrId(
    idOrSlug: string
): Promise<ProductType | null> {
    if (!idOrSlug) return null;

    await connectToDB();

    let product = await Product.findOne({ "seo.slug": idOrSlug }).populate(
        "categories",
        "name slug"
    );

    if (!product && Types.ObjectId.isValid(idOrSlug)) {
        product = await Product.findById(idOrSlug).populate(
            "categories",
            "name slug"
        );
    }

    if (!product) return null;
    return toClientProduct(product);
}
