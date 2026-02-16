import { Nav } from "@/components/Nav";
import { FormRow } from "@/components/FormRow";

export default function NewCustomer() {
  return (
    <div className="space-y-4">
      <Nav active="customers" />
      <div className="card p-4">
        <div className="text-xl font-semibold">Add customer</div>
        <form className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3" action="/api/customers/create" method="post">
          <FormRow label="Full name">
            <input name="fullName" className="input" required />
          </FormRow>
          <FormRow label="Phone">
            <input name="phone" className="input" />
          </FormRow>
          <FormRow label="Email">
            <input name="email" className="input" />
          </FormRow>
          <FormRow label="Address">
            <input name="address" className="input" />
          </FormRow>
          <FormRow label="Notes">
            <textarea name="notes" className="input" rows={3} />
          </FormRow>
          <div className="md:col-span-2 flex gap-2">
            <button className="btn btn-primary" type="submit">Save</button>
            <a className="btn" href="/app/customers">Cancel</a>
          </div>
        </form>
      </div>
    </div>
  );
}
