'use strict';
// Parses the JSON body of a course-registration request.
// Expected shape: { "course": "CPS5981", "credits": 3 }
// Returns null for any body that does not match the expected shape.
const COURSE = /^[A-Za-z]{2,4}\d{4}$/;

function parseRegistration(raw) {
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;

  const { course, credits } = body;
  if (typeof course !== 'string' || !COURSE.test(course)) return null;
  if (!Number.isInteger(credits) || credits < 1 || credits > 6) return null;

  return { course: course.toUpperCase(), credits };
}

module.exports = { parseRegistration };