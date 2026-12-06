import demoData from "@/data/demo.json";
import {
  clearAllData,
  setStoredDemoMode,
  setStoredProfile,
  setStoredRecommendResult,
  setStoredRoadmapForRole,
} from "@/lib/storage";
import type { Profile, RecommendResponse, RoadmapResponse } from "@/lib/types";

export const DEMO_ROADMAP_ROLE_ID = demoData.demoRoadmapRoleId;

export function activateDemoMode(): void {
  clearAllData();
  setStoredProfile(demoData.demoProfile as Profile);
  setStoredRecommendResult(demoData.demoRecommend as RecommendResponse);
  setStoredRoadmapForRole(
    demoData.demoRoadmapRoleId,
    demoData.demoRoadmap as RoadmapResponse
  );
  setStoredDemoMode(true);
}

export function exitDemoMode(): void {
  clearAllData();
}
