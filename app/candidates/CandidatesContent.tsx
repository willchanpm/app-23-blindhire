"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "../components/Navbar";

import { Candidate } from "../types/candidate";
import { JOBS } from "../types/job";
import { CandidateStorage } from "../utils/candidateStorage";

export default function CandidatesContent() {
  const searchParams = useSearchParams();
  const jobId = searchParams.get("jobId");
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [showDemoCandidates, setShowDemoCandidates] = useState(false);

  useEffect(() => {
    if (jobId) {
      setSelectedJob(jobId);
    }
  }, [jobId]);

  const loadCandidates = () => {
    const allCandidates = CandidateStorage.getAll();

    // Filter out demo candidates if demo mode is off
    const filteredCandidates = allCandidates.filter(
      (c: Candidate) => showDemoCandidates || !c.id.startsWith("demo-"),
    );

    // Apply job filter if selected
    const jobFilteredCandidates = selectedJob
      ? filteredCandidates.filter((c: Candidate) => c.jobId === selectedJob)
      : filteredCandidates;

    setCandidates(jobFilteredCandidates);
  };

  useEffect(() => {
    loadCandidates();
  }, [selectedJob, showDemoCandidates]);

  const handleToggleDemo = () => {
    setShowDemoCandidates(!showDemoCandidates);
  };

  const getJobTitle = (jobId: string) => {
    const job = JOBS.find((j) => j.id === jobId);
    return job ? job.title : "Unknown Position";
  };

  return (
    <>
      <Navbar />
      <main className="blind">
        <h1>Candidates</h1>
        <div className="pair">
          <fieldset>
            <legend>Filter by position</legend>
            {[{ id: "", title: "All jobs" }, ...JOBS].map((j) => (
              <label key={j.id}>
                <input
                  type="radio"
                  name="position"
                  checked={(selectedJob ?? "") === j.id}
                  onChange={() => setSelectedJob(j.id || null)}
                />
                {j.title}
              </label>
            ))}
          </fieldset>
          <section>
            <label className="showDemo">
              <input
                type="checkbox"
                checked={showDemoCandidates}
                onChange={handleToggleDemo}
              />
              Include demo candidates
            </label>
            {!candidates.length && (
              <p>
                No candidates in this view. Try including the demos or{" "}
                <a href="/">redact a CV</a>.
              </p>
            )}
            {candidates.map((c) => (
              <details key={c.id}>
                <summary>
                  <strong>{getJobTitle(c.jobId)}</strong>
                  <br />
                  {c.id.startsWith("demo-") ? "Demo · " : ""}Candidate #{c.id} ·{" "}
                  {new Date(c.createdAt).toLocaleDateString()}
                </summary>
                <article>{c.scrubbedText}</article>
              </details>
            ))}
          </section>
        </div>
      </main>
    </>
  );
}
