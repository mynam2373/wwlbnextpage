import { getAppData } from '../getAppData';
import AlternatePageClient from './AlternatePageClient';

export const revalidate = 60;

export default async function AlternatePage() {
  const { globalAudio } = await getAppData();

  // Similar structure to what the old Sanity query returned
  const firstPoem = {
    titulo: null, // Need to see if this is available in the new API's data (not explicit in the current migration)
    audioVolume: 100,
    audioUrl: null, // You'll need to link poem fragments to audio if they existed
    imageUrl: null,
    imageAlt: null
  };

  return <AlternatePageClient firstPoem={firstPoem} audioTracks={globalAudio.pistas ?? []} />;
}
