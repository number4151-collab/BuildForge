import { notFound } from "next/navigation";
import ComponentDetailsClient from "../../../components/ComponentDetailsClient";
import { hardwareComponents } from "../../../lib/components";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ComponentDetailsPage({ params }: PageProps) {
  const { id } = await params;

  const component = hardwareComponents.find(
    (item) => item.id === Number(id)
  );

  if (!component) {
    notFound();
  }

  return <ComponentDetailsClient component={component} />;
}