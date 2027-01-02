import Navbar from "../components/Navbar";

import { MOCK_COMPANY } from "../types/company";
import { JOBS } from "../types/job";
import Link from "next/link";

export default function MyCompanyPage() {
  const companyJobs = JOBS.filter((job) => MOCK_COMPANY.jobs.includes(job.id));

  return (
    <>
      <Navbar />
      <main className="blind">
        <small>Sample company</small>
        <h1>{MOCK_COMPANY.name}</h1>
        <p>{MOCK_COMPANY.description}</p>
        <dl>
          {(["industry", "size", "location", "website"] as const).map((k) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{MOCK_COMPANY[k]}</dd>
            </div>
          ))}
        </dl>
        <h2>Job listings</h2>
        {companyJobs.map((j) => (
          <Link className="jobLink" key={j.id} href={"/jobs#job-" + j.id}>
            {j.title} <span>→</span>
          </Link>
        ))}
      </main>
    </>
  );
}
