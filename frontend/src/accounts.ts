import type { Account } from "./types";

export function getRelevantMaintenanceStaff(category: string, staff: Account[]) {
  const relevant = staff.filter((item) =>
    item.specialties.some((specialty) => specialty === category),
  );
  return relevant.length ? relevant : staff;
}
