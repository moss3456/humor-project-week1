import { fetchPopularCaptionsAction } from "@/app/actions/captions/fetch-popular-captions-action";
import { fetchUserCaptionVotesAction } from "@/app/actions/captions";
import { checkAuthStatusAction } from "@/app/actions/auth/check-auth-status";
import PopularCaptionsPageClient from "@/components/popular-captions-page-client";
import { unstable_rethrow } from "next/navigation";

type PopularCaptionsFilter = "all" | "year" | "past30" | "week";

type PopularCaption = {
  id: string;
  content: string;
  image_url: string;
  like_count: number;
  is_common_use: boolean;
  created_at: string;
};

interface PopularCaptionsPageProps {
  initialFilter?: PopularCaptionsFilter;
  pastWeekHref?: string;
  pastMonthHref?: string;
  pastYearHref?: string;
  allTimeHref?: string;
}

export default async function PopularCaptionsPage({
  initialFilter = "week",
  pastWeekHref,
  pastMonthHref,
  pastYearHref,
  allTimeHref,
}: PopularCaptionsPageProps) {
  let captions: PopularCaption[] = [];
  let initialLoadFailed = false;

  try {
    captions = (await fetchPopularCaptionsAction(100, initialFilter)) as PopularCaption[];
  } catch (error) {
    unstable_rethrow(error);
    console.error("Popular captions were unavailable during the initial render:", error);
    initialLoadFailed = true;
  }

  const auth = await checkAuthStatusAction();
  const isAuthenticated = auth.isAuthenticated && !auth.isAnonymous;

  let initialUserVotes: Record<string, 1 | -1 | null> = {};
  if (isAuthenticated && captions.length > 0) {
    const captionIds = captions.map((caption) => caption.id);
    initialUserVotes = await fetchUserCaptionVotesAction(captionIds);
  }

  return (
    <PopularCaptionsPageClient
      initialFilter={initialFilter}
      pastWeekHref={pastWeekHref}
      pastMonthHref={pastMonthHref}
      pastYearHref={pastYearHref}
      allTimeHref={allTimeHref}
      initialCaptions={captions}
      initialUserVotes={initialUserVotes}
      initialIsAuthenticated={isAuthenticated}
      initialLoadFailed={initialLoadFailed}
    />
  );
}
