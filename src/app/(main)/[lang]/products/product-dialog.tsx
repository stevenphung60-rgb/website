import { ArrowRight } from "lucide-react";
import Image from "next/image";
import LocaleLink from "src/components/behaviors/LocaleLink";
import { Card, CardHeader, CardTitle } from "src/components/ui/card";
import type { Locale } from "src/lib/i18n/config";
import { getDictionary } from "src/lib/i18n/dictionaries";
import { getProductCategoryById } from "src/server/productcategories";
import type { Product } from "src/server/products";
import { getProductById } from "src/server/products";

interface ProductDialogProps {
	productId: string;
	locale: Locale;
}

/**
 * Turn a product description (plain text, often "- bullet" lines, sometimes HTML)
 * into one short line of text for the card
 * @param description - Raw product description
 * @returns Description lines joined with " · "
 */
function summarizeDescription(description: string): string {
	return description
		.replace(/<[^>]*>/g, " ")
		.split(/\r?\n/)
		.map((line) => line.replace(/^\s*[-•*–]\s*/, "").trim())
		.filter(Boolean)
		.join(" · ");
}

/**
 * Product card: product photo, category, name, short description, product code chip
 * and a "view detail" footer. The whole card is the link.
 * @param props - Product id and locale
 * @returns Product card
 */
export default async function ProductDialog({ productId, locale }: ProductDialogProps) {
	const product: Product | null = await getProductById(productId);

	if (!product) {
		return <NotFoundProductDialog locale={locale} />;
	}

	const dictionary = getDictionary(locale);

	const productName = product.name?.[locale] ?? product.name?.en ?? "";
	const productCode = product.code ?? "";
	const productSummary = summarizeDescription(
		product.description?.[locale] ?? product.description?.en ?? "",
	);

	const productCategory = product.categoryId
		? await getProductCategoryById(product.categoryId)
		: null;

	const productCategoryName = productCategory?.name?.[locale] ?? productCategory?.name?.en ?? "";

	const mainImage = product.gallery?.find((img) => img.isMain) || product.gallery?.[0];
	const codeLabel = locale === "vi" ? "Mã hàng" : "Item code";

	return (
		<LocaleLink
			href={`/products/${product.id}`}
			data-testid="product-card"
			className="group flex h-full w-full min-w-0 flex-col overflow-hidden rounded-md border border-[#E7D0AF]/70 bg-white shadow-[0_1px_2px_rgba(52,35,18,0.04)] transition duration-300 ease-out hover:-translate-y-1 hover:border-[#A87E3C]/50 hover:shadow-[0_18px_40px_rgba(52,35,18,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A87E3C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F0] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
		>
			<div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden border-b border-[#E7D0AF]/50 bg-white">
				<Image
					src={mainImage?.url || "/placeholder.svg"}
					alt={productName}
					fill
					sizes="(min-width: 1024px) 300px, 50vw"
					className="object-contain p-3 transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100 sm:p-5"
				/>
			</div>

			<div className="flex min-w-0 flex-1 flex-col p-3 sm:p-5 lg:p-6">
				{productCategoryName ? (
					<p className="line-clamp-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#A87E3C] sm:text-[12px]">
						{productCategoryName}
					</p>
				) : null}

				<h3 className="mt-1 line-clamp-2 break-words pt-[0.2em] text-[15px] font-bold uppercase leading-[1.28] text-[#342312] transition-colors duration-300 group-hover:text-[#A87E3C] sm:text-[18px] lg:text-[20px]">
					{productName}
				</h3>

				{productSummary ? (
					<p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-[#342312]/70 max-sm:hidden">
						{productSummary}
					</p>
				) : null}

				<div className="mt-auto pt-3 sm:pt-4">
					{productCode ? (
						<span className="inline-flex w-fit max-w-full rounded border border-[#E7D0AF] bg-[#FAF7F0] px-2 py-1 text-[11px] font-semibold text-[#342312]/80 sm:text-[13px]">
							<span className="truncate">
								{codeLabel}: {productCode}
							</span>
						</span>
					) : null}

					<div className="mt-3 flex items-center justify-between border-t border-[#E7D0AF]/70 pt-3 sm:mt-4 sm:pt-4">
						<span className="text-[13px] font-semibold text-[#A87E3C] sm:text-[15px]">
							{dictionary.product.viewDetail}
						</span>
						<ArrowRight
							aria-hidden="true"
							className="size-4 text-[#A87E3C] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
						/>
					</div>
				</div>
			</div>
		</LocaleLink>
	);
}

interface NotFoundProductDialogProps {
	locale: Locale;
}

function NotFoundProductDialog({ locale }: NotFoundProductDialogProps) {
	const dictionary = getDictionary(locale);

	return (
		<Card className="group cursor-pointer py-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
			<div className="flex aspect-square items-center justify-center overflow-hidden rounded-t-lg bg-[#F7F1E6] px-0">
				<p className="text-muted-foreground">{dictionary.products.notFound.title}</p>
			</div>

			<CardHeader>
				<CardTitle className="font-serif text-xl font-bold text-foreground">
					{dictionary.products.notFound.title}
				</CardTitle>
			</CardHeader>
		</Card>
	);
}
