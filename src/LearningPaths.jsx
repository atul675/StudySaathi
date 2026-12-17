import React, { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDown, ArrowRight, ArrowUpRight, BarChart3, Bookmark, Brain,
  Briefcase, Check, CheckCircle2, ChevronLeft, Clock3, Cloud, Code2, Compass,
  Cpu, Database, GitBranch, LayoutDashboard, LifeBuoy, Lock, Network, PenTool,
  Search, Shield, Smartphone, Sparkles, Target, X
} from "lucide-react";
import { learningPaths } from "./learningPaths.js";

const categories = [
  "All",
  "Software Engineering",
  "Cloud & DevOps",
  "Cybersecurity",
  "Data & AI",
  "Product & Design",
  "Core IT",
  "Career Prep",
];
const familySlugs = {
  "Software Engineering": "software",
  "Cloud & DevOps": "cloud",
  Cybersecurity: "security",
  "Data & AI": "data",
  "Product & Design": "design",
  "Core IT": "it",
  "Career Prep": "career",
};
const icons = {
  activity: Activity,
  chart: BarChart3,
  "check-circle": CheckCircle2,
  "git-branch": Activity,
  layers: LayoutDashboard,
  scan: Search,
  workflow: Activity,
  "bar-chart": BarChart3,
  brain: Brain,
  briefcase: Briefcase,
  cloud: Cloud,
  code: Code2,
  compass: Compass,
  cpu: Cpu,
  database: Database,
  layout: LayoutDashboard,
  "life-buoy": LifeBuoy,
  lock: Lock,
  network: Network,
  "pen-tool": PenTool,
  search: Search,
  shield: Shield,
  smartphone: Smartphone,
  sparkles: Sparkles,
  target: Target,
};
const stepEntries = learningPaths.flatMap((path) => path.modules.map((item) => [
  `${path.id}:${item.id}`,
  item.id,
]));
const stepIds = new Set(stepEntries.map(([stepId]) => stepId));
const legacyStepIds = new Map(stepEntries.map(([stepId, moduleId]) => [moduleId, stepId]));
const pathIds = new Set(learningPaths.map(({ id }) => id));
const completedStorageKey = "ss-learning-completed-v2";

function readArray(key) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(key) || "[]");
    return Array.isArray(saved) ? saved.filter((value) => typeof value === "string") : [];
  } catch (error) {
    console.error(`Could not read ${key} from browser storage.`, error);
    return [];
  }
}

function readCompletedSteps() {
  try {
    if (window.localStorage.getItem(completedStorageKey) !== null) {
      return [...new Set(readArray(completedStorageKey).filter((value) => stepIds.has(value)))];
    }
  } catch (error) {
    console.error("Could not check saved learning progress.", error);
    return [];
  }

  return [...new Set(readArray("ss-learning-completed-v1")
    .map((value) => stepIds.has(value) ? value : legacyStepIds.get(value))
    .filter(Boolean))];
}

function readSavedPaths() {
  return [...new Set(readArray("ss-learning-saved-v1").filter((value) => pathIds.has(value)))];
}

function getPathIdFromUrl() {
  const match = window.location.pathname.match(/^\/learning-paths\/([^/]+)\/?$/);
  let pathId = null;
  try {
    pathId = match ? decodeURIComponent(match[1]) : null;
  } catch {
    return null;
  }
  return pathIds.has(pathId) ? pathId : null;
}

function LearningPathsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [selectedPathId, setSelectedPathId] = useState(getPathIdFromUrl);
  const [completedModules, setCompletedModules] = useState(readCompletedSteps);
  const [savedPaths, setSavedPaths] = useState(readSavedPaths);
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    try {
      window.localStorage.setItem(completedStorageKey, JSON.stringify(completedModules));
      window.localStorage.setItem("ss-learning-saved-v1", JSON.stringify(savedPaths));
      setStorageError("");
    } catch (error) {
      console.error("Could not save learning path progress.", error);
      setStorageError("Progress could not be saved. Check your browser storage settings and try again.");
    }
  }, [completedModules, savedPaths]);

  useEffect(() => {
    const syncSelectedPath = () => setSelectedPathId(getPathIdFromUrl());
    window.addEventListener("popstate", syncSelectedPath);
    return () => window.removeEventListener("popstate", syncSelectedPath);
  }, []);

  const filteredPaths = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return learningPaths.filter((path) => {
      const matchesCategory = category === "All" || path.category === category;
      const matchesSaved = !showSavedOnly || savedPaths.includes(path.id);
      const searchableText = [
        path.title, path.summary, path.outcome, path.dayToDay, path.category,
        path.level, ...path.skills, ...Object.values(path.foundations),
        ...path.modules.flatMap((item) => [item.title, ...item.topics, ...item.practice]),
      ].join(" ").toLocaleLowerCase();
      return matchesCategory && matchesSaved && (!normalizedQuery || searchableText.includes(normalizedQuery));
    });
  }, [category, query, savedPaths, showSavedOnly]);

  const selectedPath = learningPaths.find((path) => path.id === selectedPathId);
  const totalModules = learningPaths.reduce((sum, path) => sum + path.modules.length, 0);
  const totalCompleted = completedModules.length;

  function toggleSavedPath(pathId) {
    setSavedPaths((current) => current.includes(pathId)
      ? current.filter((id) => id !== pathId)
      : [...current, pathId]);
  }

  function toggleModuleComplete(pathId, moduleId) {
    const stepId = `${pathId}:${moduleId}`;
    setCompletedModules((current) => current.includes(stepId)
      ? current.filter((id) => id !== stepId)
      : [...current, stepId]);
  }

  function openPath(pathId) {
    window.history.pushState({ studySaathiRoute: "detail" }, "", `/learning-paths/${encodeURIComponent(pathId)}`);
    setSelectedPathId(pathId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closePath() {
    if (window.history.state?.studySaathiRoute === "detail") {
      window.history.back();
      return;
    }

    window.history.replaceState({ studySaathiRoute: "catalog" }, "", "/learning-paths");
    setSelectedPathId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (selectedPath) {
    const Icon = icons[selectedPath.icon] || Code2;
    const relatedPaths = learningPaths.filter((path) => path.id !== selectedPath.id && path.category === selectedPath.category);
    const completedCount = selectedPath.modules.filter((item) => completedModules.includes(`${selectedPath.id}:${item.id}`)).length;
    const progress = Math.round(completedCount / selectedPath.modules.length * 100);

    return (
      <section className="subpage career-detail-page" data-family={familySlugs[selectedPath.category] || "software"}>
        <div className="career-detail-hero">
          <div className="career-detail-ambient" aria-hidden="true"><div/><div/><div/><div className="career-ambient-robot"><span/><span/><span/><i/><i/></div></div>
          <div className="career-detail-toolbar">
            <button type="button" className="career-back-button" onClick={closePath}><ChevronLeft size={17}/>All career paths</button>
            <span className="career-category-chip"><span/>{selectedPath.category}</span>
          </div>
          <div className="career-hero-main">
            <div className="career-title-block"><div className="career-role-icon"><Icon size={24}/></div><div><div className="learning-kicker">CAREER BLUEPRINT <span className="career-kicker-divider"/> {selectedPath.level.toUpperCase()}</div><h1>{selectedPath.title}</h1></div></div>
            <p className="career-hero-summary">{selectedPath.summary}</p>
            <div className="career-hero-meta"><span><Clock3 size={15}/>{selectedPath.duration}</span><span><GitBranch size={15}/>{selectedPath.modules.length} learning stages</span><span><CheckCircle2 size={15}/>{progress}% complete</span></div>
          </div>
          <div className="career-hero-progress" role="progressbar" aria-label="Roadmap progress" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100"><span style={{ width: `${progress}%` }}/></div>
          <div className="career-hero-bottom"><span>FROM FIRST PRINCIPLES TO CAREER GROWTH</span><ArrowDown size={16}/></div>
        </div>

        <div className="career-page-content">
          <section className="career-role-intro">
            <div className="career-section-eyebrow"><span>01</span>THE ROLE, MADE CLEAR</div>
            <div className="career-role-grid">
              <article className="career-role-description"><h2>What does this person actually do?</h2><p>{selectedPath.dayToDay}</p><div className="career-outcome"><div className="career-small-icon"><Briefcase size={17}/></div><div><span>REALISTIC STARTING OUTCOME</span><strong>{selectedPath.outcome}</strong></div></div></article>
              <article className="career-skill-card"><div className="career-card-topline"><span>SKILL TOOLKIT</span><span>{selectedPath.skills.length} CORE AREAS</span></div><div className="career-skill-stack">{selectedPath.skills.map((skill, index) => <div className="career-skill-node" key={skill}><span className="skill-node-index">{String(index + 1).padStart(2, "0")}</span><strong>{skill}</strong><ArrowUpRight size={14}/></div>)}</div></article>
            </div>
          </section>

          <section className="career-foundations">
            <div className="career-section-heading"><div><div className="career-section-eyebrow"><span>02</span>STARTING POINT</div><h2>What helps in this role?</h2></div><p>These are practical foundations—not universal hiring gates. Degrees, exams, and tool requirements vary by employer, country, and seniority.</p></div>
            <div className="career-foundation-grid">
              <FoundationItem title="Prerequisites" icon={Target} relevance="Role-specific" text={selectedPath.foundations.prerequisites} />
              <FoundationItem title="Math used in this role" icon={BarChart3} relevance={`${selectedPath.quantitativeRelevance} use`} text={selectedPath.foundations.math} />
              <FoundationItem title="Workplace communication" icon={PenTool} relevance="Job skill, not an exam" text={selectedPath.foundations.english} />
              <FoundationItem title="Problem-solving skills" icon={Brain} relevance="Test format varies" text={`${selectedPath.foundations.aptitude} Formal aptitude tests depend on the employer; they are not a universal requirement for this field.`} />
            </div>
          </section>

          <section className="career-roadmap-section">
            <div className="career-section-heading"><div><div className="career-section-eyebrow"><span>03</span>THE LEARNING JOURNEY</div><h2>Follow the branches, build the skills.</h2></div><p>Each stage unlocks the next. Topic nodes show what to learn; project nodes show how to prove it.</p></div>
            <div className="roadmap-flow" aria-label={`${selectedPath.title} learning roadmap`}>
              <div className="roadmap-origin"><div className="roadmap-origin-icon"><Target size={19}/></div><div><span>YOUR STARTING POINT</span><strong>Curiosity + consistent practice</strong></div><ArrowDown size={17}/></div>
              {selectedPath.modules.map((item, index) => {
                const isComplete = completedModules.includes(`${selectedPath.id}:${item.id}`);
                return (
                  <article className={`roadmap-stage ${isComplete ? "complete" : ""}`} key={item.id}>
                    <div className="roadmap-stage-spine"><span className="roadmap-stage-marker">{isComplete ? <Check size={16}/> : String(index + 1).padStart(2, "0")}</span>{index < selectedPath.modules.length - 1 && <span className="roadmap-connector"/>}</div>
                    <div className="roadmap-stage-body">
                      <div className="roadmap-stage-heading"><div><span className="roadmap-stage-kicker">STAGE {String(index + 1).padStart(2, "0")} <span/> CORE SKILLS</span><h3>{item.title}</h3></div><button type="button" className={`module-complete-button ${isComplete ? "is-complete" : ""}`} onClick={() => toggleModuleComplete(selectedPath.id, item.id)} aria-pressed={isComplete}>{isComplete ? <><Check size={15}/> Completed</> : "Mark complete"}</button></div>
                      <div className="roadmap-branches">
                        <div className="roadmap-branch"><div className="roadmap-branch-label"><span className="branch-junction"><GitBranch size={14}/></span><strong>LEARN THESE TOPICS</strong><span>{item.topics.length} NODES</span></div><div className="roadmap-topic-branches">{item.topics.map((topic, topicIndex) => <div className="roadmap-topic-node" key={topic}><span>{String(topicIndex + 1).padStart(2, "0")}</span><p>{topic}</p></div>)}</div></div>
                        <div className="roadmap-branch project-branch"><div className="roadmap-branch-label"><span className="branch-junction"><Code2 size={14}/></span><strong>PROVE IT WITH PRACTICE</strong><span>{item.practice.length} BUILDS</span></div><div className="roadmap-project-list">{item.practice.map((practice, practiceIndex) => <article className="roadmap-project-node" key={practice}><span className="project-index">BUILD {String(practiceIndex + 1).padStart(2, "0")}</span><p>{practice}</p></article>)}</div></div>
                      </div>
                    </div>
                  </article>
                );
              })}
              <div className="roadmap-origin roadmap-destination"><div className="roadmap-origin-icon"><CheckCircle2 size={19}/></div><div><span>CAREER-READY PORTFOLIO</span><strong>Projects, clear explanations, and evidence of your skills</strong></div></div>
            </div>
          </section>

          <section className="career-growth-section">
            <div className="career-section-heading"><div><div className="career-section-eyebrow"><span>04</span>WHERE THE ROLE CAN LEAD</div><h2>One starting point. Multiple futures.</h2></div><p>Progression depends on experience, opportunities, and your interests; titles vary across organizations.</p></div>
            <div className="career-growth-flow">
              {selectedPath.careerGrowth.growthStages.map((stage, index) => <React.Fragment key={stage}><div className={`growth-step ${index === 0 ? "growth-start" : ""}`}><span>LEVEL {String(index + 1).padStart(2, "0")}</span><strong>{stage}</strong></div>{index < selectedPath.careerGrowth.growthStages.length - 1 && <ArrowRight className="growth-arrow" size={16}/>}</React.Fragment>)}
            </div>
            <div className="career-branch-grid">{selectedPath.careerGrowth.growthBranches.map((branch, index) => <article className="career-branch-card" key={branch.title}><div className="career-branch-graphic"><span/><span/><span/></div><div className="career-branch-count">CAREER BRANCH 0{index + 1}</div><h3>{branch.title}</h3><p>{branch.description}</p></article>)}</div>
          </section>

          {!!relatedPaths.length && <section className="related-careers"><div className="career-section-heading"><div><div className="career-section-eyebrow"><span>05</span>NEIGHBOURING PATHS</div><h2>Related roles to compare</h2></div><p>Explore adjacent roles before choosing a specialization.</p></div><div className="related-career-list">{relatedPaths.slice(0, 5).map((path) => {const RelatedIcon = icons[path.icon] || Code2;return <button type="button" className="related-career-link" key={path.id} onClick={() => openPath(path.id)}><span className="related-career-icon"><RelatedIcon size={17}/></span><span><strong>{path.title}</strong><small>{path.category} · {path.level}</small></span><ArrowUpRight size={16}/></button>;})}</div></section>}

          <div className="career-detail-footer"><span>CAREER EXPLORATION, NOT A GUARANTEE</span><p>This roadmap is a structured starting point. Requirements vary by employer, location, and specialization. Build fundamentals, make projects, verify current role expectations, and keep learning.</p></div>
        </div>
      </section>
    );
  }

  return (
    <section className="subpage learning-page">
      <div className="learning-hero">
        <div className="learning-hero-copy">
          <div className="learning-kicker"><Sparkles size={15}/> CAREER-READY LEARNING</div>
          <h1>Choose a role.<br/><span>See your path clearly.</span></h1>
          <p>Understand what the job involves, what to learn first, and how to practise before choosing a direction.</p>
        </div>
        <div className="learning-hero-stats" aria-label="Career roadmap library summary">
          <div><strong>{learningPaths.length}</strong><span>role & prep paths</span></div>
          <div><strong>{totalModules}</strong><span>learning modules</span></div>
          <div><strong>{totalCompleted}/{totalModules}</strong><span>modules complete</span></div>
        </div>
        <div className="learning-orbit" aria-hidden="true"><div/><div/><div/></div>
      </div>

      <div className="learning-section-heading">
        <div>
          <div className="eyebrow"><Target size={15}/> EXPLORE CAREER OPTIONS</div>
          <h2>Start with the work, not the trend.</h2>
          <p>Compare role outcomes and day-to-day work before investing in a roadmap.</p>
        </div>
        <button type="button" className={`saved-filter ${showSavedOnly ? "active" : ""}`} onClick={() => setShowSavedOnly(!showSavedOnly)} aria-pressed={showSavedOnly}>
          <Bookmark size={16}/>{showSavedOnly ? "Saved roadmaps" : "Show saved"}
        </button>
      </div>

      <div className="learning-controls">
        <label className="learning-search">
          <Search size={18}/><span className="sr-only">Search career roadmaps</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search roles, skills, subjects, or topics..." />
        </label>
        <div className="learning-filters" aria-label="Filter by career family">
          {categories.map((item) => (
            <button type="button" key={item} className={`learning-filter ${category === item ? "active" : ""}`} onClick={() => setCategory(item)} aria-pressed={category === item}>
              {item}
            </button>
          ))}
        </div>
      </div>

      {filteredPaths.length ? (
        <div className="learning-path-grid">
          {filteredPaths.map((path) => {
            const Icon = icons[path.icon] || Code2;
            const completed = path.modules.filter((item) => completedModules.includes(`${path.id}:${item.id}`)).length;
            const percent = Math.round(completed / path.modules.length * 100);
            const isSaved = savedPaths.includes(path.id);
            return (
              <article className="learning-path-card" key={path.id}>
                <div className="learning-card-top">
                  <div className="learning-path-icon"><Icon size={20}/></div>
                  <button type="button" className={`bookmark-button ${isSaved ? "saved" : ""}`} onClick={() => toggleSavedPath(path.id)} aria-label={`${isSaved ? "Remove" : "Save"} ${path.title}`} aria-pressed={isSaved}>
                    <Bookmark size={17} fill={isSaved ? "currentColor" : "none"}/>
                  </button>
                </div>
                <div className="learning-card-meta"><span>{path.category}</span><span className="meta-dot"/><span>{path.level}</span></div>
                <h3>{path.title}</h3>
                <p className="learning-card-summary">{path.summary}</p>
                <div className="learning-outcome"><Briefcase size={14}/><span>{path.outcome}</span></div>
                <div className="learning-skill-list">{path.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
                <div className="learning-card-progress">
                  <div className="learning-progress-label"><span>{completed ? `${completed} / ${path.modules.length} modules complete` : `${path.modules.length} learning modules`}</span><span>{completed ? `${percent}%` : path.duration}</span></div>
                  <div className="learning-progress-track" role="progressbar" aria-label={`${path.title} progress`} aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100"><span style={{ width: `${percent}%` }}/></div>
                </div>
                <button type="button" className="learning-open-button" onClick={() => openPath(path.id)}>{percent ? "Continue roadmap" : "Explore full roadmap"}<ArrowRight size={17}/></button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="learning-empty">
          <div className="empty-illustration"><Search size={23}/></div>
          <h3>No roadmaps found</h3><p>Try a different search term or career-family filter.</p>
          <button className="secondary-button" type="button" onClick={() => { setQuery(""); setCategory("All"); setShowSavedOnly(false); }}>Clear filters</button>
        </div>
      )}

      {storageError && <p className="learning-storage-error" role="alert">{storageError}</p>}
    </section>
  );
}

function FoundationItem({ title, icon: Icon, text, relevance }) {
  return <article className="foundation-card"><div className="foundation-icon"><Icon size={16}/></div><div><div className="foundation-title-row"><h4>{title}</h4>{relevance && <span>{relevance}</span>}</div><p>{text}</p></div></article>;
}

export default LearningPathsPage;
