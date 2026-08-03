import { useMemo, useState } from "react"
import { ApnaSelect } from "@alsocoder/apna-select"

const statusOptions = [
  { value: "active", label: "Active" },
  { value: "pending", label: "Pending" },
  { value: "inactive", label: "Inactive" },
  { value: "archived", label: "Archived" },
]

const cityOptions = Array.from({ length: 20 }, (_, index) => ({
  value: `city-${index + 1}`,
  label: `City ${index + 1}`,
}))

const mockUsers = [
  { id: "1", name: "Aarav Sharma" },
  { id: "2", name: "Priya Patel" },
  { id: "3", name: "Rahul Verma" },
  { id: "4", name: "Sneha Gupta" },
  { id: "5", name: "Vikram Singh" },
  { id: "6", name: "Ananya Das" },
  { id: "7", name: "Karan Mehta" },
  { id: "8", name: "Neha Joshi" },
]

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="space-y-3 rounded-xl border border-input bg-card p-5">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export default function App() {
  const [status, setStatus] = useState("")
  const [skills, setSkills] = useState<string[]>([])
  const [badgeSkills, setBadgeSkills] = useState<string[]>(["react", "node"])
  const [city, setCity] = useState("")
  const [clearableStatus, setClearableStatus] = useState("active")

  const groupedCountryOptions = useMemo(
    () => [
      { value: "in", label: "India", group: "Asia" },
      { value: "jp", label: "Japan", group: "Asia" },
      { value: "us", label: "United States", group: "Americas" },
      { value: "ca", label: "Canada", group: "Americas" },
    ],
    []
  )

  const skillOptions = useMemo(
    () => [
      { value: "react", label: "React" },
      { value: "node", label: "Node.js" },
      { value: "tailwind", label: "Tailwind CSS" },
      { value: "typescript", label: "TypeScript" },
      { value: "mongodb", label: "MongoDB" },
    ],
    []
  )

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 p-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">@alsocoder/apna-select</h1>
        <p className="text-sm text-muted-foreground">
          Playground for static, multi-select, search, and async modes.
        </p>
      </header>

      <Section title="Static single select">
        <ApnaSelect
          options={statusOptions}
          value={status}
          onValueChange={setStatus}
          placeholder="Select status"
        />
        <p className="text-sm text-muted-foreground">Selected: {status || "none"}</p>
      </Section>

      <Section title="Multi select">
        <ApnaSelect
          multiple
          options={skillOptions}
          value={skills}
          onValueChange={setSkills}
          placeholder="Select skills"
        />
        <p className="text-sm text-muted-foreground">
          Selected: {skills.length ? skills.join(", ") : "none"}
        </p>
      </Section>

      <Section title="Client-side search (20+ options)">
        <ApnaSelect
          options={cityOptions}
          value={city}
          onValueChange={setCity}
          placeholder="Search city"
        />
      </Section>

      <Section title="Clearable select">
        <ApnaSelect
          clearable
          options={statusOptions}
          value={clearableStatus}
          onValueChange={setClearableStatus}
          placeholder="Select status"
        />
      </Section>

      <Section title="Multi select with badges">
        <ApnaSelect
          multiple
          multipleDisplay="badges"
          clearable
          options={skillOptions}
          value={badgeSkills}
          onValueChange={setBadgeSkills}
          placeholder="Select skills"
        />
      </Section>

      <Section title="Option groups">
        <ApnaSelect
          options={groupedCountryOptions}
          placeholder="Select country"
        />
      </Section>

      <Section title="Custom styling (CSS variables + classNames)">
        <div className="demo-custom-apna-select-theme">
          <ApnaSelect
            options={statusOptions}
            placeholder="Custom styled select"
            classNames={{
              content: "demo-custom-apna-select-theme",
              option: "demo-option",
            }}
          />
        </div>
      </Section>

      <Section title="Async fetch-once (custom loadOptions)">
        <ApnaSelect
          loadOptions={async () => {
            await new Promise((resolve) => setTimeout(resolve, 800))
            return cityOptions
          }}
          placeholder="Load cities from API"
        />
      </Section>

      <Section title="Async server search (custom loadOptions)">
        <ApnaSelect
          searchMode="server"
          debounceMs={300}
          minSearchLength={1}
          loadOptions={async (search) => {
            await new Promise((resolve) => setTimeout(resolve, 400))
            return mockUsers
              .filter((user) =>
                user.name.toLowerCase().includes(search.toLowerCase())
              )
              .map((user) => ({ value: user.id, label: user.name }))
          }}
          placeholder="Search users"
        />
      </Section>

      <Section title="Native form submit">
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault()
            const formData = new FormData(event.currentTarget)
            alert(`service=${formData.get("service")}`)
          }}
        >
          <ApnaSelect
            name="service"
            options={statusOptions}
            placeholder="Select service"
          />
          <button
            type="submit"
            className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
          >
            Submit form
          </button>
        </form>
      </Section>
    </main>
  )
}
