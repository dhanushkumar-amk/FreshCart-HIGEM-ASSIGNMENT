import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container page">
      <h1>This shelf is empty.</h1>
      <p>The page you requested could not be found.</p>
      <Link className="button" href="/shop">
        Back to groceries
      </Link>
    </div>
  );
}
