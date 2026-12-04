import { getProductBySlugOrId } from "@/lib/products";
import ProductDetailClient from "./ProductDetailClient";

interface ProductPageProps {
    params: Promise<{ id: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
    const { id } = await params;
    const product = await getProductBySlugOrId(id);

    return <ProductDetailClient product={product} productParam={id} />;
}
