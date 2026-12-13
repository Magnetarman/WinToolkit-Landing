import { motion } from "motion/react";
import {
  GitBranch,
  GitCommit,
  GitPullRequest,
  CircleDot,
  CheckCircle,
  AlertTriangle,
  Clock,
  Star,
} from "lucide-react";
import { useState } from "react";
import { useOnlineGitHubData } from "../hooks/useGitHubData";
import { StatCard } from "./StatCard";
import { useTranslation } from "../i18n/LanguageContext";

type BranchTab = "main" | "dev";

const EXCLUDED_BOT_LOGINS = new Set([
  "github-actions[bot]",
  "dependabot[bot]",
  "dependabot",
]);

function isBotContributor(login: string): boolean {
  const normalized = login.trim().toLowerCase();
  return (
    EXCLUDED_BOT_LOGINS.has(normalized) ||
    normalized.endsWith("[bot]") ||
    normalized.endsWith("-bot") ||
    normalized.includes("github-actions")
  );
}

export function RepositoryStatus() {
  const [activeBranch, setActiveBranch] = useState<BranchTab>("main");
  const { data, loading, error } = useOnlineGitHubData();
  const { t } = useTranslation();

  const branchData =
    activeBranch === "main" && data?.mainCommits
      ? data.mainCommits
      : activeBranch === "dev" && data?.devCommits
        ? data.devCommits
        : null;
  const branchLabel = activeBranch === "main" ? t.repoStatus.mainBranch : t.repoStatus.devBranch;
  const visibleContributors = (data?.contributors ?? []).filter(
    (contributor) => !isBotContributor(contributor.login),
  );

  // Get last 24 weeks for the chart
  const weeklyData = branchData?.weekly?.slice(-24) || [];

  if (error) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
        className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 md:py-16"
      >
        <div className="bg-white/[0.03] backdrop-blur-3xl rounded-[2.5rem] p-4 sm:p-6 md:p-8 shadow-2xl shadow-black/40 border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />

          <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
            <div className="p-2 sm:p-3 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-md">
              <GitBranch className="text-slate-300" size={20} />
            </div>
            <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-wide">
              {t.repoStatus.title}
            </h3>
          </div>

          <div className="text-center py-12 sm:py-16">
            <div className="text-slate-400 mb-4">
              <AlertTriangle size={48} />
            </div>
            <h4 className="text-lg sm:text-xl font-semibold text-white mb-2">
              {t.repoStatus.errorTitle}
            </h4>
            <p className="text-slate-500 text-sm">
              {t.repoStatus.errorText}
            </p>
          </div>
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6 }}
      className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 md:py-16"
    >
      <div className="bg-white/[0.03] backdrop-blur-3xl rounded-[2.5rem] p-4 sm:p-6 md:p-8 shadow-2xl shadow-black/40 border border-white/10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />

        {/* Header */}
        <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="p-2 sm:p-3 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-md">
            <GitBranch className="text-slate-300" size={20} />
          </div>
          <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-wide">
            {t.repoStatus.title}
          </h3>
        </div>

        {/* GitHub Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-8">
          <StatCard
            title={t.repoStatus.openIssues}
            value={data?.openIssues ?? "-"}
            description={t.repoStatus.issuesDesc}
            icon={<AlertTriangle className="text-amber-400" size={20} />}
            loading={loading}
            glowColor="rgba(251,191,36,0.15)"
            href="https://github.com/Magnetarman/WinToolkit/issues"
          />
          <StatCard
            title={t.repoStatus.pullRequests}
            value={data?.pullRequests ?? "-"}
            description={t.repoStatus.prsDesc}
            icon={<GitPullRequest className="text-emerald-400" size={20} />}
            loading={loading}
            glowColor="rgba(52,211,153,0.15)"
            href="https://github.com/Magnetarman/WinToolkit/pulls"
          />
          <StatCard
            title={t.repoStatus.stars}
            value={data?.stars ?? "-"}
            description={t.repoStatus.starsDesc}
            icon={<Star className="text-yellow-400" size={20} />}
            loading={loading}
            glowColor="rgba(250,204,21,0.15)"
            href="https://github.com/Magnetarman/WinToolkit/stargazers"
          />
        </div>

        {/* Separator: Status Commit */}
        <div className="relative py-4 sm:py-6 mb-4">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-white/10" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-[#050505] px-4 text-xs font-bold text-slate-500 uppercase tracking-widest backdrop-blur-xl rounded-full border border-white/10 py-1">
              {t.repoStatus.commitStatus}
            </span>
          </div>
        </div>

        {/* Branch Tabs */}
        <div className="flex flex-col sm:flex-row border-b border-white/10 mb-6 sm:mb-8">
          <button
            onClick={() => setActiveBranch("main")}
            aria-label={t.repoStatus.mainBranchAria}
            aria-pressed={activeBranch === "main"}
            className={`flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 py-3 sm:py-4 text-sm font-semibold tracking-wide transition-all duration-300 relative min-h-[44px] ${
              activeBranch === "main"
                ? "text-white"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <div
              className={`p-1.5 sm:p-2 rounded-xl border transition-all duration-300 ${
                activeBranch === "main"
                  ? "bg-cyan-500/20 border-cyan-500/40"
                  : "bg-white/5 border-white/10"
              }`}
            >
              <CheckCircle
                className={
                  activeBranch === "main" ? "text-cyan-300" : "text-slate-500"
                }
                size={16}
              />
            </div>
            <span>{t.repoStatus.mainBranch}</span>
            {activeBranch === "main" && (
              <span className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
            )}
          </button>

          <button
            onClick={() => setActiveBranch("dev")}
            aria-label={t.repoStatus.devBranchAria}
            aria-pressed={activeBranch === "dev"}
            className={`flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 py-3 sm:py-4 text-sm font-semibold tracking-wide transition-all duration-300 relative min-h-[44px] ${
              activeBranch === "dev"
                ? "text-white"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <div
              className={`p-1.5 sm:p-2 rounded-xl border transition-all duration-300 ${
                activeBranch === "dev"
                  ? "bg-red-500/20 border-red-500/40"
                  : "bg-white/5 border-white/10"
              }`}
            >
              <AlertTriangle
                className={
                  activeBranch === "dev" ? "text-red-300" : "text-slate-500"
                }
                size={16}
              />
            </div>
            <span>{t.repoStatus.devBranch}</span>
            {activeBranch === "dev" && (
              <span className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent" />
            )}
          </button>
        </div>

        {/* Branch Stats */}
        <div className="flex flex-col gap-4 sm:gap-6 mb-8">
          {/* Total Commits Card */}
          <div
            className={`bg-white/[0.02] backdrop-blur-xl rounded-[2rem] p-4 sm:p-6 shadow-2xl border ${
              activeBranch === "main"
                ? "border-cyan-500/30"
                : "border-red-500/30"
            } flex flex-col sm:flex-row items-center justify-between relative overflow-hidden`}
          >
            <div
              className="absolute inset-0 opacity-20"
              style={{
                boxShadow: `inset 0 0 60px -20px ${
                  activeBranch === "main"
                    ? "rgba(6,182,212,0.3)"
                    : "rgba(239,68,68,0.3)"
                }`,
              }}
            />
            <div className="relative z-10 flex w-full items-center justify-between">
              <div>
                <h4 className="text-slate-400 font-medium tracking-wide text-sm sm:mb-2">
                  {t.repoStatus.totalCommits}
                </h4>
                <div className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight drop-shadow-md">
                  {loading ? (
                    <div className="h-8 sm:h-12 w-24 sm:w-32 bg-white/10 animate-pulse rounded-xl overflow-hidden relative">
                      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                    </div>
                  ) : (
                    branchData?.total || 0
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mt-2 font-light">
                  {t.repoStatus.totalCommitsOnBranch} {branchLabel}
                </p>
              </div>
              {/* Last commit info */}
              <div className="flex flex-col items-end mt-4 sm:mt-0">
                <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                  <Clock size={14} />
                  <span>{t.repoStatus.lastCommit}</span>
                </div>
                {loading ? (
                  <div className="h-5 w-28 bg-white/10 animate-pulse rounded" />
                ) : branchData?.lastCommit ? (
                  <div className="text-right">
                    <p className="text-white font-medium text-sm sm:text-base">
                      {new Date(branchData.lastCommit).toLocaleDateString(
                        t.repoStatus.locale,
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        },
                      )}
                    </p>
                    <p
                      className={`${activeBranch === "main" ? "text-cyan-300" : "text-red-300"} text-xs sm:text-sm`}
                    >
                      {new Date(branchData.lastCommit).toLocaleTimeString(
                        t.repoStatus.locale,
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      )}
                    </p>
                  </div>
                ) : (
                  <span className="text-slate-500 text-sm">N/A</span>
                )}
              </div>
            </div>
          </div>

          {/* Commit Frequency Card */}
          <div
            className={`bg-white/[0.02] backdrop-blur-xl rounded-[2rem] p-4 sm:p-8 shadow-2xl border ${
              activeBranch === "main"
                ? "border-cyan-500/30"
                : "border-red-500/30"
            } flex flex-col relative overflow-hidden w-full`}
          >
            <div
              className="absolute inset-0 opacity-20"
              style={{
                boxShadow: `inset 0 0 60px -20px ${
                  activeBranch === "main"
                    ? "rgba(6,182,212,0.3)"
                    : "rgba(239,68,68,0.3)"
                }`,
              }}
            />
            <div className="relative z-10 w-full">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h4 className="text-slate-300 font-bold tracking-wide text-lg">
                    {t.repoStatus.developmentTrend}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 font-light">
                    {t.repoStatus.commitFreq}
                  </p>
                </div>
                <div
                  className={`p-2 sm:p-3 rounded-2xl border ${
                    activeBranch === "main"
                      ? "bg-cyan-500/20 border-cyan-500/40"
                      : "bg-red-500/20 border-red-500/40"
                  } backdrop-blur-md flex-shrink-0`}
                >
                  <GitCommit
                    className={
                      activeBranch === "main" ? "text-cyan-300" : "text-red-300"
                    }
                    size={20}
                  />
                </div>
              </div>

              {/* Bar Chart Container */}
              <div className="relative h-40 sm:h-56 mt-4 pt-4">
                {/* Horizontal Guide Lines */}
                <div className="absolute inset-0 flex flex-col justify-between pt-4 pb-6 pointer-events-none">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="w-full h-px bg-white/5" />
                  ))}
                </div>

                <div className="h-full flex items-end justify-between gap-1 sm:gap-3 pb-6 relative z-10">
                  {weeklyData.length > 0 ? (
                    weeklyData.map((week, index) => {
                      const maxCount = Math.max(
                        ...weeklyData.map((w) => w.count),
                        1,
                      );
                      const height =
                        week.count === 0 ? 0 : (week.count / maxCount) * 100;

                      return (
                        <div
                          key={index}
                          className="flex-1 flex flex-col items-center justify-end h-full group relative"
                        >
                          {/* Tooltip on hover */}
                          <div className="absolute -top-10 scale-0 group-hover:scale-100 transition-transform duration-200 bg-slate-800 text-white text-xs py-1 px-2 rounded whitespace-nowrap z-20 pointer-events-none shadow-lg border border-white/10">
                            {week.count} commit
                            <br />
                            <span className="text-slate-400 text-[10px]">
                              {week.date}
                            </span>
                          </div>

                          {/* Minimal bar representation */}
                          <div className="w-full h-full flex items-end justify-center relative">
                            {week.count > 0 ? (
                              <div
                                className={`w-full sm:w-4/5 rounded-t-md transition-all duration-700 ease-out ${
                                  activeBranch === "main"
                                    ? "bg-gradient-to-t from-cyan-600 to-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                                    : "bg-gradient-to-t from-red-600 to-red-400 shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                                }`}
                                style={{ height: `${Math.max(height, 5)}%` }}
                              />
                            ) : (
                              <div className="w-full sm:w-4/5 h-[2px] bg-white/10 rounded-full" />
                            )}
                          </div>

                          {/* Month labels (roughly every 4 weeks) */}
                          {index % 4 === 0 && (
                            <span className="absolute -bottom-6 text-[9px] sm:text-[10px] text-slate-500 font-medium tracking-wider">
                              {new Date(week.date).toLocaleDateString(t.repoStatus.locale, {
                                month: "short",
                              })}
                            </span>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-500 text-sm">
                      {loading ? (
                        <div className="flex gap-2 w-full justify-between items-end pb-6">
                          {[...Array(24)].map((_, i) => (
                            <div
                              key={i}
                              className="w-full bg-white/5 animate-pulse rounded-t-md"
                              style={{ height: `${Math.random() * 80 + 10}%` }}
                            />
                          ))}
                        </div>
                      ) : (
                        t.repoStatus.noData
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Separator: Dev Branch Contributors */}
        <div className="relative py-4 sm:py-6 mb-4">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-white/10" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-[#050505] px-4 text-xs font-bold text-slate-500 uppercase tracking-widest backdrop-blur-xl rounded-full border border-white/10 py-1">
              {t.repoStatus.contributorsTitle}
            </span>
          </div>
        </div>

        {/* Contributors Section */}
        <div className="pt-2 sm:pt-4">
          {visibleContributors.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
              {visibleContributors.map((contributor) => (
                <a
                  key={contributor.login}
                  href={contributor.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-white/[0.02] backdrop-blur-xl rounded-2xl p-3 sm:p-4 shadow-xl border border-white/10 flex flex-col items-center text-center hover:-translate-y-2 hover:bg-white/[0.08] hover:border-white/20 hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)] transition-all duration-500 group"
                >
                  <img
                    src={contributor.avatar_url}
                    alt={`${t.repoStatus.contributorAvatarAlt} ${contributor.login} ${t.repoStatus.contributorAvatarAltSuffix}`}
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-white/20 mb-2 sm:mb-3 group-hover:border-cyan-500/50 transition-all duration-300"
                    loading="lazy"
                    decoding="async"
                    width={56}
                    height={56}
                  />
                  <span className="text-white font-medium text-xs sm:text-sm truncate w-full">
                    {contributor.login}
                  </span>
                  <div className="flex items-center gap-2 mt-2 text-[10px] sm:text-xs">
                    <span className="flex items-center gap-1 text-slate-400">
                      <GitCommit size={10} />
                      {contributor.contributions}
                    </span>
                    <span className="flex items-center gap-1 text-slate-400">
                      <GitPullRequest size={10} />
                      {contributor.prs}
                    </span>
                    <span className="flex items-center gap-1 text-slate-400">
                      <CircleDot size={10} />
                      {contributor.issues}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center py-8 text-slate-500">
              {loading ? (
                <div className="flex gap-3">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="w-20 h-24 bg-white/10 animate-pulse rounded-2xl"
                    />
                  ))}
                </div>
              ) : (
                <p>{t.repoStatus.noContributors}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}

