import { Challenge, ChallengeCategory } from "../types/cyber";
import { challengesPart1 } from "./challengesDataPart1";
import { challengesPart2 } from "./challengesDataPart2";

export const allChallenges: Challenge[] = [
  ...challengesPart1,
  ...challengesPart2
].sort((a, b) => a.id - b.id);

export function getChallengeById(id: number): Challenge | undefined {
  return allChallenges.find(c => c.id === id);
}

export function getChallengesByCategory(category: ChallengeCategory): Challenge[] {
  if (category === "Tất cả") return allChallenges;
  return allChallenges.filter(c => c.category === category);
}

export function getCategoriesList(): { name: ChallengeCategory; count: number }[] {
  const categories: ChallengeCategory[] = [
    "Tất cả",
    "HSCD",
    "Mã độc",
    "Red Team",
    "Blue Team",
    "Forensic",
    "OSINT",
    "Web Exploit",
    "Backlink",
    "WarmUp",
    "CyberArena"
  ];

  return categories.map(cat => ({
    name: cat,
    count: cat === "Tất cả" ? allChallenges.length : allChallenges.filter(c => c.category === cat).length
  }));
}

export function getOverallStats(solvedIds: number[]) {
  const total = allChallenges.length;
  const solved = solvedIds.length;
  const totalPoints = allChallenges.reduce((sum, c) => sum + c.points, 0);
  const earnedPoints = allChallenges
    .filter(c => solvedIds.includes(c.id))
    .reduce((sum, c) => sum + c.points, 0);

  const redTeamChallenges = allChallenges.filter(c => c.category === "Red Team");
  const blueTeamChallenges = allChallenges.filter(c => c.category === "Blue Team");
  const hscdChallenges = allChallenges.filter(c => c.category === "HSCD");
  const malwareChallenges = allChallenges.filter(c => c.category === "Mã độc");

  return {
    total,
    solved,
    percentage: total > 0 ? Math.round((solved / total) * 100) : 0,
    totalPoints,
    earnedPoints,
    redTeamCount: redTeamChallenges.length,
    redTeamSolved: redTeamChallenges.filter(c => solvedIds.includes(c.id)).length,
    blueTeamCount: blueTeamChallenges.length,
    blueTeamSolved: blueTeamChallenges.filter(c => solvedIds.includes(c.id)).length,
    hscdCount: hscdChallenges.length,
    malwareCount: malwareChallenges.length
  };
}
