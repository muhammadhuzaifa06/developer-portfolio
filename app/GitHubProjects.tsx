"use client";

import { useEffect, useState } from "react";
import { Github, Star, GitFork, ExternalLink } from "lucide-react";

interface Repository {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count?: number;
  forks_count?: number;
  topics: string[];
  fork: boolean;
  archived: boolean;
}

// Render the two verified projects immediately, even in a local file preview.
// A successful response replaces this snapshot, respecting changes to GitHub topics.
const savedProjects: Repository[] = [
  {
    id: -1, name: "Heart Disease Prediction",
    description: "Compare three machine learning models on 303 Cleveland records. Adjust the decision threshold to see how missed cases and false alarms change.",
    html_url: "https://github.com/muhammadhuzaifa06/heart-disease-prediction",
    homepage: "https://heart-disease-prediction-one-gamma.vercel.app/",
    language: "Python", topics: ["scikit-learn","classification"], fork: false, archived: false
  },
  {
    id: -2, name: "Python Lab Activities",
    description: "A collection of Python programming exercises from my coursework.",
    html_url: "https://github.com/muhammadhuzaifa06/Python-lab-activities",
    homepage: null, language: "Python", topics: [], fork: false, archived: false
  }
];

export default function GitHubProjects() {
  const [projects, setProjects] = useState<Repository[]>(savedProjects);

  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProjects() {
      try {
        const username = "muhammadhuzaifa06";
        const repositories: Repository[] = [];

        let page = 1;

        while (true) {
          const response = await fetch(
            `https://api.github.com/users/${username}/repos?per_page=100&sort=updated&page=${page}`,
            {
              signal: controller.signal,
              headers: {
                Accept: "application/vnd.github+json",
              },
            }
          );

          if (!response.ok) {
            throw new Error("Unable to fetch repositories");
          }

          const data: Repository[] = await response.json();

          repositories.push(...data);

          if (data.length < 100) break;

          page++;
        }

        const approvedProjects = repositories.filter(
          (repo) =>
            repo.topics?.includes("portfolio-project") &&
            !repo.fork &&
            !repo.archived &&
            repo.name !== "developer-portfolio"
        );

        setProjects(approvedProjects);
      } catch {
        if (!controller.signal.aborted) {
          setError(true);
        }
      }
    }

    void fetchProjects();
    return () => controller.abort();
  }, []);

  if (projects.length === 0) return null;

  return (
    <div className="mt-14">
      <h3 className="text-3xl font-bold mb-8">
        More projects<span className="text-violet-600">.</span>
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2  gap-6">
        {projects.map((repo) => (
          <article
            key={repo.id}
            className="flex flex-col rounded-3xl border border-gray-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-violet-400"
          >
            <div className="flex justify-between items-center mb-5">
              <Github size={28} className="text-violet-600" />

              {repo.stargazers_count != null && repo.forks_count != null && <div className="flex gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Star size={16} />
                  {repo.stargazers_count}
                </span>

                <span className="flex items-center gap-1">
                  <GitFork size={16} />
                  {repo.forks_count}
                </span>
              </div>}
            </div>

            <h4 className="text-xl font-bold capitalize mb-3 break-words">
              {repo.name.replace(/[-_]/g, " ")}
            </h4>

            <p className="text-gray-600 mb-5 flex-1">
              {repo.description || "Explore this project on GitHub."}
            </p>

            <div className="flex flex-wrap gap-2 mb-6">
              {repo.language && (
                <span className="rounded-full bg-violet-100 px-3 py-1 text-sm text-violet-700">
                  {repo.language}
                </span>
              )}

              {repo.topics
                .filter((topic) => topic !== "portfolio-project")
                .slice(0, 3)
                .map((topic) => (
                  <span
                    key={topic}
                    className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-600"
                  >
                    {topic}
                  </span>
                ))}
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <a
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 font-semibold hover:text-violet-600"
              >
                <Github size={18} />
                Source Code
              </a>

              {repo.homepage?.startsWith("https://") && (
                <a
                  href={repo.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-violet-600 font-semibold"
                >
                  <ExternalLink size={18} />
                  Live Demo
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
      {error && <p className="py-8">Showing saved projects. <a href="https://github.com/muhammadhuzaifa06" className="underline">View GitHub profile ↗</a></p>}
    </div>
  );
}
