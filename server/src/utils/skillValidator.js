const { SKILLS } = require("../config/skillCatalog");

function validateSkills(skills) {
  if (!Array.isArray(skills)) return false;
  return skills.every(skill => SKILLS.includes(skill));
}

module.exports = { validateSkills };
