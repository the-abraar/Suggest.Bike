/** schema.org data for one page. `<` is escaped so data cannot close the script tag. */
export function JsonLd({ data }: { data: object }) {
  // safe-html: JSON.stringify of build-time data, escaped to prevent script breakout
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
