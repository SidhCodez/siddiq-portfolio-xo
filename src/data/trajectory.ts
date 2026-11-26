import trajectoryData from "../../content/trajectory.json";

export interface TrajectoryItem {
  id: string;
  period: string;
  role: string;
  organization: string;
  location?: string;
  description: string;
  deliverables: string[];
  order: number;
}

/** Content lives in content/trajectory.json and is published by the admin panel. */
export const TRAJECTORY: TrajectoryItem[] = trajectoryData as TrajectoryItem[];

export const TRAJECTORY_BY_ORDER = [...TRAJECTORY].sort(
  (a, b) => a.order - b.order
);
