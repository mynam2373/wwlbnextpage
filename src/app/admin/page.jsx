import { getAdminData } from '../data/adminActions';
import AdminClient from './AdminClient';

export default async function AdminPage() {
  let initialData = { items: [], gallery: { images: [], audio: [] }, fragments: [], settings: {}, volumes: [], mailbox: [] };
  try {
    initialData = await getAdminData();
  } catch (err) {
    console.error('Error fetching admin data:', err);
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-black text-zinc-100 selection:bg-amber-500 selection:text-black">
      <AdminClient initialData={initialData} />
    </div>
  );
}