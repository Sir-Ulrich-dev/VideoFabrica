import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReviewScreen from "../../_components/ReviewScreen";
import { findVideo, parseVideoNumber } from "../../_lib/data";

type ReviewPageProps = PageProps<"/admin/review/[number]">;

async function videoFromParams(params: ReviewPageProps["params"]) {
  const { number: raw } = await params;
  const number = parseVideoNumber(raw);
  return number === null ? undefined : findVideo(number);
}

export async function generateMetadata({
  params,
}: ReviewPageProps): Promise<Metadata> {
  const video = await videoFromParams(params);
  return {
    title: video
      ? `Разбор #${video.number} — VideoFabrica`
      : "Разбор — VideoFabrica",
  };
}

export default async function AdminReviewPage({ params }: ReviewPageProps) {
  const video = await videoFromParams(params);

  if (!video) notFound();

  return <ReviewScreen key={video.number} video={video} />;
}
