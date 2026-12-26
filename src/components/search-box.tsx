import Form from "next/form";

export function SearchBox({ action, label, value }: { action: string; label: string; value?: string }) {
  return (
    <Form action={action} className="flex w-full gap-2 sm:w-auto" role="search">
      <input name="q" type="search" defaultValue={value} placeholder={label} aria-label={label} className="input sm:w-64" />
      <button className="button button-quiet">Search</button>
    </Form>
  );
}
