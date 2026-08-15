const request = async (url) => {
  const response = await fetch(url);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "Request failed");
  return body;
};

export const getHealth = () => request("/api/health");
export const getSkills = () => request("/api/skills");
export const getRoles = () => request("/api/roles");
export const getLocations = () => request("/api/locations");

export const getCandidates = ({ skill, role, location }) => {
  const params = new URLSearchParams({ skill, role, location });
  return request(`/api/candidates?${params.toString()}`);
};

export const getCandidate = (id) => request(`/api/candidates/${encodeURIComponent(id)}`);
export const getSkillInsight = (skill) => request(`/api/insights/skill/${encodeURIComponent(skill)}`);
