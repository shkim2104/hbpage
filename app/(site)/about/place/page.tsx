import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { SubPage } from "@/components/sub-page";
import { ExternalLink, FactGrid } from "@/components/ui";
import { getPlaces } from "@/lib/content";

export const metadata: Metadata = { title: "연습 장소" };

export default async function PlacePage() {
  const places = await getPlaces();
  return (
    <SubPage href="/about/place">
      {places.map((place) => (
        <section key={place.id} className="place">
          <div className="section-head">
            <div>
              <p className="place__kind">{place.kind}</p>
              <h2>{place.name}</h2>
            </div>
            <ExternalLink href={place.mapUrl} label="길찾기" />
          </div>
          <div className="place__photos">
            <Photo photo={place.photo} caption={`${place.kind} 사진 자리`} />
            <Photo photo={null} placeholder="map" caption="지도 자리" />
          </div>
          <FactGrid facts={place.facts} />
        </section>
      ))}
    </SubPage>
  );
}
