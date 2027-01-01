import { GameDetailSkeleton } from "../../components/Skeletons";

export default function Loading() {
  return (
    <div className="bg-ink-950 min-h-screen">
      <GameDetailSkeleton />
    </div>
  );
}
