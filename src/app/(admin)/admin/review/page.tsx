import { redirect } from "next/navigation";
import { DEFAULT_REVIEW_NUMBER, reviewHref } from "../_lib/data";

export default function AdminReviewIndexPage() {
  redirect(reviewHref(DEFAULT_REVIEW_NUMBER));
}
