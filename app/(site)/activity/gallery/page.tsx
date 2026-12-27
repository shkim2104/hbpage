import type { Metadata } from "next";
import { SubPage } from "@/components/sub-page";
import { getGallery } from "@/lib/content";
import { Gallery } from "./gallery";

export const metadata: Metadata = { title: "갤러리" };

export default async function GalleryPage() {
  return (
    <SubPage href="/activity/gallery">
      <Gallery photos={await getGallery()} />
    </SubPage>
  );
}
