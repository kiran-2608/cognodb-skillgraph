export const queries = {
  skills: `
    MATCH (s:Skill)
    RETURN s.name AS name, s.category AS category
    ORDER BY s.name
  `,
  roles: `
    MATCH (r:Role)
    RETURN r.name AS name
    ORDER BY r.name
  `,
  locations: `
    MATCH (c:Candidate)
    RETURN DISTINCT c.location AS location
    ORDER BY location
  `,
  candidates: `
    MATCH (c:Candidate)
    WHERE ($skill = '' OR EXISTS {
      MATCH (c)-[:HAS_SKILL]->(s:Skill)
      WHERE toLower(s.name) = toLower($skill)
    })
    AND ($location = '' OR toLower(c.location) = toLower($location))
    AND ($role = '' OR EXISTS {
      MATCH (c)-[:TARGETS_ROLE]->(r:Role)
      WHERE toLower(r.name) = toLower($role)
    })
    OPTIONAL MATCH (c)-[:HAS_SKILL]->(s:Skill)
    OPTIONAL MATCH (c)-[:TARGETS_ROLE]->(r:Role)
    RETURN c.id AS id,
           c.name AS name,
           c.title AS title,
           c.experience AS experience,
           c.location AS location,
           c.bio AS bio,
           collect(DISTINCT s.name) AS skills,
           collect(DISTINCT r.name) AS roles
    ORDER BY c.name
    LIMIT $limit
  `,
  candidateById: `
    MATCH (c:Candidate {id: $id})
    OPTIONAL MATCH (c)-[:HAS_SKILL]->(s:Skill)
    OPTIONAL MATCH (c)-[:WORKED_ON]->(p:Project)
    OPTIONAL MATCH (c)-[:WORKED_AT]->(co:Company)
    OPTIONAL MATCH (c)-[:TARGETS_ROLE]->(r:Role)
    RETURN c.id AS id,
           c.name AS name,
           c.title AS title,
           c.experience AS experience,
           c.location AS location,
           c.bio AS bio,
           collect(DISTINCT s.name) AS skills,
           collect(DISTINCT p.name) AS projects,
           collect(DISTINCT co.name) AS companies,
           collect(DISTINCT r.name) AS roles
  `,
  skillInsight: `
    MATCH (c:Candidate)-[:WORKED_ON]->(p:Project)-[:REQUIRES_SKILL]->(s:Skill)
    WHERE toLower(s.name) = toLower($skill)
    OPTIONAL MATCH (c)-[:WORKED_AT]->(co:Company)-[:USES_SKILL]->(s)
    RETURN c.id AS id,
           c.name AS name,
           collect(DISTINCT p.name) AS projects,
           collect(DISTINCT co.name) AS companies
    ORDER BY c.name
  `,
  graphStats: `
    CALL {
      MATCH (n) RETURN count(n) AS nodes
    }
    CALL {
      MATCH ()-[r]->() RETURN count(r) AS relationships
    }
    RETURN nodes, relationships
  `
};
