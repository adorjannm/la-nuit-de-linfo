import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ROOM_IDS, ROOM_INFO, isRoomId } from '@/features/walkthrough/rooms/chain';
import styles from '@/features/walkthrough/walkthrough.module.css';

// Exactly the rooms in the chain are exported; any other ID is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return ROOM_IDS.map((room) => ({ room }));
}

export async function generateMetadata({ params }: PageProps<'/rooms/[room]'>): Promise<Metadata> {
  const { room } = await params;
  if (!isRoomId(room)) return { title: 'Room' };
  const { title } = ROOM_INFO[room];
  return { title: `${title} room`, description: `Walk through the ${title} room in 3D.` };
}

/** The room's intro. The 3D stage and its controls live in the rooms layout, shared by every room. */
export default async function RoomPage({ params }: PageProps<'/rooms/[room]'>) {
  const { room } = await params;
  if (!isRoomId(room)) notFound();
  const { title, description } = ROOM_INFO[room];
  return (
    <header className={styles.intro}>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  );
}
