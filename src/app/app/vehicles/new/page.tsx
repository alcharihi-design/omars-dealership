import { Nav } from "@/components/Nav";
import { FormRow } from "@/components/FormRow";

export default function NewVehicle() {
  return (
    <div className="space-y-4">
      <Nav active="vehicles" />
      <div className="card p-4">
        <div className="text-xl font-semibold">Add vehicle</div>
        <form className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3" action="/api/vehicles/create" method="post">
          <FormRow label="Stock Number">
            <input name="stockNumber" className="input" placeholder="OM-1002" />
          </FormRow>
          <FormRow label="VIN">
            <input name="vin" className="input" placeholder="1HG..." />
          </FormRow>
          <FormRow label="Year">
            <input name="year" className="input" type="number" defaultValue={2020} required />
          </FormRow>
          <FormRow label="Make">
            <input name="make" className="input" placeholder="Jeep" required />
          </FormRow>
          <FormRow label="Model">
            <input name="model" className="input" placeholder="Grand Cherokee" required />
          </FormRow>
          <FormRow label="Trim">
            <input name="trim" className="input" placeholder="Limited" />
          </FormRow>
          <FormRow label="Mileage">
            <input name="mileage" className="input" type="number" placeholder="45000" />
          </FormRow>
          <FormRow label="Color">
            <input name="color" className="input" placeholder="Black" />
          </FormRow>
          <FormRow label="Title Status">
            <input name="titleStatus" className="input" placeholder="Clean / Salvage / Rebuilt" />
          </FormRow>
          <FormRow label="Purchase Price (USD)">
            <input name="purchasePrice" className="input" placeholder="10235" required />
          </FormRow>
          <FormRow label="Status">
            <select name="status" className="input" defaultValue="AVAILABLE">
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="SOLD">SOLD</option>
              <option value="HOLD">HOLD</option>
              <option value="IN_TRANSIT">IN_TRANSIT</option>
              <option value="REPAIR">REPAIR</option>
            </select>
          </FormRow>
          <FormRow label="Notes">
            <textarea name="notes" className="input" rows={3} placeholder="Notes..." />
          </FormRow>

          <div className="md:col-span-2 flex gap-2">
            <button className="btn btn-primary" type="submit">Save</button>
            <a className="btn" href="/app/vehicles">Cancel</a>
          </div>
        </form>
      </div>
    </div>
  );
}
