/** Renders text with ~old price~ segments struck through (same markup as WhatsApp). */
export function Strike({ text }: { text: string }) {
  return (
    <>
      {text.split('~').map((part, i) =>
        i % 2 ? (
          <s key={i} className="opacity-60">
            <span className="sr-only">was </span>
            {part}
            <span className="sr-only">, now</span>
          </s>
        ) : (
          part
        ),
      )}
    </>
  );
}
