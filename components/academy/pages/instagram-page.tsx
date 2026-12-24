import { AcademyMediaSection } from "@/components/academy/academy-media";
import { SocialChannelBody, SocialChannelHero } from "@/components/site/social-channel-page";
import { academyClassPhotos, academyTrainingVideos } from "@/lib/academy-media";
import type { SocialChannelPageData } from "@/lib/social-channel-data";

export function InstagramPage({ page }: { page: SocialChannelPageData }) {
  return (
    <div className="ac-page" data-rda-instagram-page="true">
      <SocialChannelHero page={page} />

      <AcademyMediaSection
        description="Selected August and September class photos, shown in full frame alongside two evergreen training groups."
        id="academy-class-photos"
        items={academyClassPhotos}
        title="Recent class photos"
      />
      <AcademyMediaSection
        description="Captioned Instagram reels with posters. Press play to watch — clips never autoplay with sound."
        id="academy-training-videos"
        items={academyTrainingVideos}
        title="Captioned training clips"
      />

      <SocialChannelBody page={page} />
    </div>
  );
}
