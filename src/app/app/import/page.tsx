import { Nav } from "@/components/Nav";

export default function ImportPage() {
  return (
    <div className="space-y-4">
      <Nav active="import" />
      <div className="card p-4 space-y-3">
        <div className="text-xl font-semibold">Import Vehicles (Copart / IAAI / Manheim)</div>
        <div className="text-sm text-gray-600">
          Upload a CSV file exported from the auction. The system will try to map common columns automatically.
          After import, check Vehicles list and edit any missing fields.
        </div>

        <form className="space-y-3" action="/api/import/vehicles" method="post" encType="multipart/form-data">
          <div>
            <label className="text-sm">Source</label>
            <select name="source" className="input mt-1" defaultValue="COPART">
              <option value="COPART">Copart</option>
              <option value="IAAI">IAAI</option>
              <option value="MANHEIM">Manheim</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <label className="text-sm">CSV File</label>
            <input className="input mt-1" type="file" name="file" accept=".csv,text/csv" required />
          </div>

          <div className="flex gap-2">
            <button className="btn btn-primary" type="submit">Import</button>
            <a className="btn" href="/app/vehicles">Go to Vehicles</a>
          </div>
        </form>

        <div className="text-xs text-gray-500">
          Tip: If your CSV uses different column names, you can still import and then edit in Vehicles.
        </div>
      </div>
    </div>
  );
}
