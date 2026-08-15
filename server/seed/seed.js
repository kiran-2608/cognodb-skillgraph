import { runQuery, closeDriver } from "../src/db.js";

const statements = [
  `CREATE CONSTRAINT candidate_id IF NOT EXISTS FOR (c:Candidate) REQUIRE c.id IS UNIQUE`,
  `CREATE CONSTRAINT project_id IF NOT EXISTS FOR (p:Project) REQUIRE p.id IS UNIQUE`,
  `CREATE CONSTRAINT company_name IF NOT EXISTS FOR (c:Company) REQUIRE c.name IS UNIQUE`,
  `CREATE CONSTRAINT skill_name IF NOT EXISTS FOR (s:Skill) REQUIRE s.name IS UNIQUE`,
  `CREATE CONSTRAINT role_name IF NOT EXISTS FOR (r:Role) REQUIRE r.name IS UNIQUE`
];

const seed = [
  {
    candidate: ["c1", "Aarav Mehta", "Senior Full Stack Engineer", 6, "Bengaluru", "Builds scalable web products with a focus on developer experience."],
    skills: [["React","Frontend"],["Node.js","Backend"],["MongoDB","Database"],["Docker","DevOps"],["TypeScript","Language"]],
    role: "Full Stack Engineer",
    company: ["CloudNova", "SaaS"],
    project: ["p1", "CommerceFlow", "E-commerce", "A high-volume marketplace platform."],
    projectSkills: ["React","Node.js","MongoDB","Docker"]
  },
  {
    candidate: ["c2", "Diya Sharma", "Frontend Engineer", 4, "Hyderabad", "Frontend specialist who builds accessible, fast customer experiences."],
    skills: [["React","Frontend"],["TypeScript","Language"],["Next.js","Frontend"],["GraphQL","Backend"]],
    role: "Frontend Engineer",
    company: ["PixelWorks", "Product"],
    project: ["p2", "HealthPortal", "Healthcare", "A patient-facing appointment and records portal."],
    projectSkills: ["React","TypeScript","Next.js"]
  },
  {
    candidate: ["c3", "Rohan Das", "Backend Engineer", 5, "Pune", "Backend engineer focused on APIs, distributed systems and cloud infrastructure."],
    skills: [["Node.js","Backend"],["PostgreSQL","Database"],["Docker","DevOps"],["Kubernetes","DevOps"],["Redis","Database"]],
    role: "Backend Engineer",
    company: ["ScaleStack", "Cloud"],
    project: ["p3", "LogiTrack", "Logistics", "Real-time fleet and shipment tracking."],
    projectSkills: ["Node.js","Docker","Kubernetes","Redis"]
  },
  {
    candidate: ["c4", "Meera Iyer", "ML Engineer", 3, "Chennai", "ML engineer combining Python services with practical product analytics."],
    skills: [["Python","Language"],["Machine Learning","AI"],["FastAPI","Backend"],["PostgreSQL","Database"]],
    role: "ML Engineer",
    company: ["InsightLabs", "AI"],
    project: ["p4", "DemandSense", "Retail", "Demand forecasting and inventory recommendations."],
    projectSkills: ["Python","Machine Learning","PostgreSQL"]
  },
  {
    candidate: ["c5", "Kabir Singh", "DevOps Engineer", 7, "Hyderabad", "Platform engineer specializing in cloud automation and reliable delivery pipelines."],
    skills: [["Docker","DevOps"],["Kubernetes","DevOps"],["AWS","Cloud"],["Terraform","DevOps"],["Node.js","Backend"]],
    role: "DevOps Engineer",
    company: ["CloudNova", "SaaS"],
    project: ["p5", "DeployHub", "Developer Tools", "Self-service deployment automation for product teams."],
    projectSkills: ["Docker","Kubernetes","AWS","Terraform"]
  },
  {
    candidate: ["c6", "Ananya Rao", "Product Engineer", 5, "Bengaluru", "Product engineer comfortable across UI, APIs and data-heavy workflows."],
    skills: [["React","Frontend"],["Node.js","Backend"],["PostgreSQL","Database"],["TypeScript","Language"],["AWS","Cloud"]],
    role: "Product Engineer",
    company: ["FinEdge", "Fintech"],
    project: ["p6", "PayPilot", "Fintech", "Payment operations and reconciliation platform."],
    projectSkills: ["React","Node.js","PostgreSQL","AWS"]
  },
  {
    candidate: ["c7", "Vikram Nair", "Full Stack Engineer", 8, "Mumbai", "Senior engineer with broad web architecture and platform experience."],
    skills: [["React","Frontend"],["Node.js","Backend"],["PostgreSQL","Database"],["Docker","DevOps"],["AWS","Cloud"]],
    role: "Full Stack Engineer",
    company: ["FinEdge", "Fintech"],
    project: ["p7", "LedgerOne", "Fintech", "A financial ledger and reporting system."],
    projectSkills: ["Node.js","PostgreSQL","Docker","AWS"]
  },
  {
    candidate: ["c8", "Ishita Kapoor", "Software Engineer", 2, "Delhi", "Software engineer interested in modern frontend and API development."],
    skills: [["React","Frontend"],["Node.js","Backend"],["TypeScript","Language"],["MongoDB","Database"]],
    role: "Software Engineer",
    company: ["PixelWorks", "Product"],
    project: ["p8", "Evently", "Events", "Event registration and ticketing application."],
    projectSkills: ["React","Node.js","TypeScript","MongoDB"]
  }
];

async function createCandidate(data) {
  const [id, name, title, experience, location, bio] = data.candidate;
  await runQuery(
    `MERGE (c:Candidate {id: $id})
     SET c.name=$name, c.title=$title, c.experience=$experience, c.location=$location, c.bio=$bio`,
    { id, name, title, experience, location, bio }
  );

  await runQuery(
    `MERGE (co:Company {name:$companyName})
     SET co.industry=$industry
     WITH co MATCH (c:Candidate {id:$id}) MERGE (c)-[:WORKED_AT]->(co)`,
    { id, companyName: data.company[0], industry: data.company[1] }
  );

  for (const [skillName, category] of data.skills) {
    await runQuery(
      `MERGE (s:Skill {name: $skillName}) SET s.category=$category
       WITH s MATCH (c:Candidate {id:$id}) MERGE (c)-[:HAS_SKILL]->(s)`,
      { id, skillName, category }
    );
    await runQuery(
      `MATCH (co:Company {name:$companyName}), (s:Skill {name:$skillName})
       MERGE (co)-[:USES_SKILL]->(s)`,
      { companyName: data.company[0], skillName }
    );
  }

  await runQuery(
    `MERGE (r:Role {name:$role})
     WITH r MATCH (c:Candidate {id:$id}) MERGE (c)-[:TARGETS_ROLE]->(r)`,
    { id, role: data.role }
  );

  const [projectId, projectName, domain, description] = data.project;
  await runQuery(
    `MERGE (p:Project {id:$projectId})
     SET p.name=$projectName, p.domain=$domain, p.description=$description
     WITH p MATCH (c:Candidate {id:$id}) MERGE (c)-[:WORKED_ON]->(p)`,
    { id, projectId, projectName, domain, description }
  );

  for (const skillName of data.projectSkills) {
    await runQuery(
      `MATCH (p:Project {id:$projectId}), (s:Skill {name:$skillName})
       MERGE (p)-[:REQUIRES_SKILL]->(s)`,
      { projectId, skillName }
    );
  }
}

async function main() {
  for (const statement of statements) {
    await runQuery(statement);
  }

  for (const data of seed) {
    await createCandidate(data);
  }

  console.log(`Seeded ${seed.length} candidates and their graph relationships.`);
}

main()
  .catch(error => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDriver();
  });
