"use client";

import { useEffect, useState } from "react";
import { Field, TwoColumns } from "@/components/FormCard";
import { authApi, errorText } from "@/lib/api";
import { toOptions, type Address, type Option } from "@/lib/background";
import { COUNTRIES } from "@/lib/countries";
import { useUnsaved } from "@/lib/unsaved";
import { useBackground } from "./BackgroundProvider";
import { Card, FormEnd, SelectField, formClass } from "./Fields";
import SearchSelect from "./SearchSelect";

type Subdistrict = [name: string, thaiName: string, postcodes: number[]];
type District = [name: string, thaiName: string, subdistricts: Subdistrict[]];
type Province = [name: string, thaiName: string, districts: District[]];

const EMPTY: Address = {
  country: "TH",
  line: "",
  province: "",
  district: "",
  subdistrict: "",
  city: "",
  state: "",
  postcode: "",
};

const ABROAD: Option[] = COUNTRIES.filter((country) => country.iso !== "TH").map((country) => ({
  value: country.iso,
  label: country.name,
  flag: country.flag,
}));

function byName(rows: [string, string, unknown][]): Option[] {
  return rows
    .map(([name, thaiName]) => ({ value: name, label: `${name} (${thaiName})` }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

function check(form: Address) {
  if (!form.line.trim()) return "Please enter your address.";
  if (form.country === "TH") {
    if (!form.province) return "Please choose a province.";
    if (!form.district) return "Please choose a district.";
    if (!form.subdistrict) return "Please choose a subdistrict.";
    return form.postcode ? "" : "Please choose a postcode.";
  }
  if (!form.country) return "Please choose a country.";
  return form.city.trim() ? "" : "Please enter the city.";
}

export default function AddressForm() {
  const { background, reload } = useBackground();
  const markUnsaved = useUnsaved("address");
  const [form, setForm] = useState<Address>(background.address ?? EMPTY);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const inThailand = form.country === "TH";

  useEffect(() => {
    if (!inThailand) return;
    fetch("/thai-address.json")
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error("Not found"))))
      .then(setProvinces)
      .catch(() => setError("The Thai address list did not load. Please refresh the page."));
  }, [inThailand]);

  const districts = provinces.find(([name]) => name === form.province)?.[2] ?? [];
  const subdistricts = districts.find(([name]) => name === form.district)?.[2] ?? [];
  const postcodes = subdistricts.find(([name]) => name === form.subdistrict)?.[2] ?? [];

  function change(changes: Partial<Address>) {
    markUnsaved(true);
    setError("");
    setSaved(false);
    setForm((current) => ({ ...current, ...changes }));
  }

  function chooseSubdistrict(subdistrict: string) {
    const codes = subdistricts.find(([name]) => name === subdistrict)?.[2] ?? [];
    change({ subdistrict, postcode: codes.length === 1 ? String(codes[0]) : "" });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const problem = check(form);
    if (problem) return setError(problem);
    setBusy(true);
    try {
      await authApi("/profile/address", { method: "PUT", body: form });
      markUnsaved(false);
      setSaved(true);
      await reload();
    } catch (failure) {
      setError(errorText(failure));
    }
    setBusy(false);
  }

  return (
    <Card title="Current address" note="Optional">
      <form onSubmit={save} noValidate className={formClass}>
        <fieldset className="text-[15px]">
          <legend>Where do you live now?</legend>
          <div className="flex flex-wrap gap-x-7">
            {["Thailand", "Abroad"].map((place) => (
              <label key={place} className="flex min-h-11 items-center gap-2.5">
                <input
                  type="radio"
                  name="place"
                  checked={inThailand === (place === "Thailand")}
                  onChange={() => change({ ...EMPTY, country: place === "Thailand" ? "TH" : "" })}
                  className="size-5 accent-navy"
                />
                {place}
              </label>
            ))}
          </div>
        </fieldset>
        <Field
          id="address_line"
          label={inThailand ? "House number, building, street" : "Address"}
          maxLength={200}
          value={form.line}
          onValue={(line) => change({ line })}
        />
        {inThailand ? (
          <>
            <TwoColumns>
              <SearchSelect
                label="Province"
                value={form.province}
                options={byName(provinces)}
                onSelect={(province) => change({ province, district: "", subdistrict: "", postcode: "" })}
              />
              <SearchSelect
                label="District"
                value={form.district}
                options={byName(districts)}
                disabled={!form.province}
                placeholder={form.province ? "Select" : "Choose a province first"}
                onSelect={(district) => change({ district, subdistrict: "", postcode: "" })}
              />
            </TwoColumns>
            <TwoColumns>
              <SearchSelect
                label="Subdistrict"
                value={form.subdistrict}
                options={byName(subdistricts)}
                disabled={!form.district}
                placeholder={form.district ? "Select" : "Choose a district first"}
                onSelect={chooseSubdistrict}
              />
              {postcodes.length > 1 ? (
                <SelectField
                  label="Postcode (this area has more than one)"
                  value={form.postcode}
                  options={toOptions(postcodes.map(String))}
                  onSelect={(postcode) => change({ postcode })}
                />
              ) : (
                <Field id="postcode" label="Postcode" readOnly value={form.postcode}>
                  <p className="mt-1 text-sm text-neutral-600">Filled in for you</p>
                </Field>
              )}
            </TwoColumns>
          </>
        ) : (
          <>
            <TwoColumns>
              <SearchSelect label="Country" value={form.country} options={ABROAD} onSelect={(country) => change({ country })} />
              <Field id="city" label="City" maxLength={100} value={form.city} onValue={(city) => change({ city })} />
            </TwoColumns>
            <TwoColumns>
              <Field id="state" label="State or region (optional)" maxLength={100} value={form.state} onValue={(state) => change({ state })} />
              <Field
                id="postcode"
                label="Postcode (optional)"
                maxLength={12}
                value={form.postcode}
                onValue={(postcode) => change({ postcode })}
              />
            </TwoColumns>
          </>
        )}
        <FormEnd error={error} busy={busy} saved={saved} />
      </form>
    </Card>
  );
}
