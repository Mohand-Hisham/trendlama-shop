import EmptyState from "@/components/EmptyState";

export default function NotFound() {
  return (
    <div className="wrap">
      <EmptyState title="We can't find that page" text="The product or link may have moved." />
    </div>
  );
}
