import Link from "next/link";
import { Identity } from "@/components/Identity";
import { Arrow } from "@/components/Arrow";
import { copy } from "@/data/site";

export default function NotFound() {
  return (
    <>
      <header className="document-header">
        <Link href="/">
          <Identity />
        </Link>
      </header>
      <main className="not-found">
        <span className="mono accent">404 / Page not found</span>
        <h1>
          {copy.notFound.heading[0]}
          <br />
          {copy.notFound.heading[1]}
        </h1>
        <p>{copy.notFound.description}</p>
        <Link href="/" className="text-link">
          {copy.notFound.back} <Arrow />
        </Link>
      </main>
    </>
  );
}
