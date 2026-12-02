import VerifyTranscript from "../VerifyTranscript";

export default async function VerifyCodePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  console.log(code , "Code from params")
  return <VerifyTranscript code={decodeURIComponent(code)} />;
}
