import { CardSkeleton, TableSkeleton } from "@/components/admin-states";

export default function PanelLoading() {
  return (
    <div className="space-y-6">
      <TableSkeleton rows={2} cols={2} />
      <CardSkeleton />
      <TableSkeleton rows={6} cols={6} />
    </div>
  );
}
