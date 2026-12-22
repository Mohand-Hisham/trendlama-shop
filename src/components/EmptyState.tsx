import Link from "next/link";

const EmptyState = ({ title, text }: { title: string; text: string }) => (
  <div className="py-20 text-center">
    <h1 className="text-3xl font-medium tracking-tight">{title}</h1>
    <p className="mx-auto mt-3 max-w-md text-mute">{text}</p>
    <Link href="/products" className="btn btn-dark mt-8">
      Browse products
    </Link>
  </div>
);

export default EmptyState;
