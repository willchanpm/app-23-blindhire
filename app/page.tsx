"use client";

import { useState, useCallback } from "react";
import { CandidateStorage } from "./utils/candidateStorage";
import Navbar from "./components/Navbar";

import { JOBS } from "./types/job";
import { extractTextFromDocx } from "./utils/docxExtract";

const sampleCV =
  "Alex Rivera\nalex.rivera@example.invalid · Brisbane, Australia\n\nProduct Manager · Orchard Lane Retail · 2022–2025\nLed a checkout team of six engineers and a designer. Interviewed 24 shoppers about payment friction and tested a shorter checkout. Increased completed orders by 18% over two quarters.\nBuilt a weekly SQL dashboard to track conversion, refunds and repeat orders.\n\nAssociate Product Manager · Creekside Goods · 2020–2022\nWorked with customer support to redesign order tracking. Reduced delivery enquiries by 12% in six months.\n\nSkills\nSQL, customer interviews, A/B testing, product analytics and roadmapping";
function sampleFile() {
  return new File([sampleCV], "Alex-Rivera-CV.txt", { type: "text/plain" });
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    originalText: string;
    scrubbedText: string;
  } | null>(null);
  const [show, setShow] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string>("");

  function loadSample() {
    setFile(sampleFile());
    setError(null);
    if (!selectedJobId)
      setSelectedJobId(JOBS.find((j) => j.title === "Product Manager")!.id);
  }
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
      setSuccess(null);
    }
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setError(null);
      setSuccess(null);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !selectedJobId) {
      setError("Please select both a file and a job position");
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      let fileText: string;

      if (file.type === "application/pdf") {
        // Upload PDF to OpenAI and get the content
        const formData = new FormData();
        formData.append("file", file);
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        if (!response.ok) throw new Error("Failed to upload PDF");
        const data = await response.json();
        fileText = data.text;
      } else if (
        file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) {
        // Handle DOCX
        fileText = await extractTextFromDocx(file);
      } else {
        // Handle plain text
        fileText = await file.text();
      }

      // Send extracted text to the API
      const scrubberResponse = await fetch("/api/scrubber", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: fileText, jobId: selectedJobId }),
      });

      if (!scrubberResponse.ok) {
        throw new Error("Failed to process the file");
      }

      const data = await scrubberResponse.json();
      if (data.error) {
        throw new Error(data.error);
      }

      // Store the candidate in localStorage
      CandidateStorage.save(data.candidate);
      setSuccess(data.candidate);
      setShow(false);
      setFile(null);
      setSelectedJobId("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An error occurred while processing your file",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="blind">
        <div className="sample">
          <b>Demo</b> Use fictional CVs only. Files are processed by AI and both
          versions are saved in this browser.
        </div>
        {success ? (
          <>
            <h1>Review redactions</h1>
            <p role="status">
              Saved to Candidates. Check the result for identifying details.
            </p>
            <button aria-pressed={show} onClick={() => setShow(!show)}>
              {show ? "Hide original" : "Show original"}
            </button>
            <div className="pair">
              <article>
                <h2>Redacted CV</h2>
                {success.scrubbedText}
              </article>
              {show && (
                <article>
                  <h2>Original CV</h2>
                  {success.originalText}
                </article>
              )}
            </div>
            <button onClick={() => setSuccess(null)}>Review another CV</button>
          </>
        ) : (
          <>
            <h1>Redact a CV</h1>
            {!file && (
              <button type="button" className="tryCV" onClick={loadSample}>
                Use sample CV
              </button>
            )}
            <form onSubmit={handleSubmit}>
              <fieldset disabled={isLoading}>
                <legend>01 / Position</legend>
                {JOBS.map((job) => (
                  <label key={job.id}>
                    <input
                      type="radio"
                      name="role"
                      checked={selectedJobId === job.id}
                      onChange={() => setSelectedJobId(job.id)}
                    />
                    {job.title}
                  </label>
                ))}
              </fieldset>
              <section>
                <h2>02 / Document</h2>
                <label
                  className="drop"
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <input
                    key={file?.name ?? "empty"}
                    disabled={isLoading}
                    type="file"
                    accept=".pdf,.docx,.txt"
                    onChange={handleFileChange}
                  />
                  <strong>
                    {isDragging
                      ? "Drop here"
                      : file?.name || "Choose or drop a CV"}
                  </strong>{" "}
                  PDF, DOCX or TXT
                </label>
                {file && (
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => setFile(null)}
                  >
                    Remove file
                  </button>
                )}
                {error && <p role="alert">{error}</p>}
                <button
                  type="submit"
                  disabled={!selectedJobId || !file || isLoading}
                >
                  {isLoading ? "Redacting…" : "Redact and save →"}
                </button>
              </section>
            </form>
          </>
        )}
      </main>
    </>
  );
}
