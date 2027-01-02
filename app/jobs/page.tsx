"use client";

import Navbar from "../components/Navbar";

import { JOBS } from "../types/job";
import Link from "next/link";

export default function JobsPage() {
  return (
    <>
      <Navbar />
      <main className="blind">
        <h1>Job ads</h1>
        <p>{JOBS.length} sample openings</p>
        {JOBS.map((job) => (
          <section className="opening" key={job.id} id={"job-" + job.id}>
            <h2>{job.title}</h2>
            <small>
              {job.department} / {job.level}
            </small>
            <p>{job.description}</p>
            <details>
              <summary>Requirements</summary>
              <ul>
                {job.requirements.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </details>
            <Link href={"/candidates?jobId=" + job.id}>View candidates →</Link>
          </section>
        ))}
      </main>
    </>
  );
}
