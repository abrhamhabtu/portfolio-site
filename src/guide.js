import { EDUCATION, EXPERIENCE, PROFILE, PROJECTS, SKILLS } from "./data";

export const topics = [
  { label: "Autonomous fleets", prompt: "Why is Abrham a fit for autonomous fleets?", icon: "car" },
  { label: "Software projects", prompt: "What has Abrham built?", icon: "folder" },
  { label: "Fleet experience", prompt: "Tell me about Abrham’s fleet operations experience.", icon: "doc" },
  { label: "Hiring and contact", prompt: "How do I get in touch?", icon: "phone" },
];

export function guideReply(question) {
  const text = question.toLowerCase();
  const project = PROJECTS.find(({ name, id }) => {
    if (id === "tesla-inventory-analyzer") return /\b(vin|hw4|inventory analyzer)\b/.test(text);
    return text.includes(name.toLowerCase());
  });
  if (project) {
    return { text: project.blurb + "\n\n" + project.kind + " · " + project.tags.join(", "), view: "projects" };
  }

  const experience = EXPERIENCE.find(({ org }) => {
    const name = org.split(/,| — | \/ /)[0];
    return text.includes(name.toLowerCase());
  });
  if (experience) {
    return { text: experience.role + " at " + experience.org + ". " + experience.points.join(" "), view: "resume" };
  }

  if (/\b(contact|reach|email|phone|touch|hire|hiring|roles?|recruiting|relocat\w*|availability)\b/.test(text)) {
    return { text: "Abrham is based in Las Vegas and interested in fleet management, fleet software, and autonomous vehicle operations. You can reach him at " + PROFILE.email + ".", view: "contact" };
  }
  if (/\b(autonom\w*|self-driving|robotaxi|waymo|zoox|fsd|av)\b/.test(text)) {
    return { text: "Abrham brings hands-on dispatch, routing, vehicle readiness, and safety experience to autonomous fleet operations. He’s managed drivers and vehicles in Las Vegas and wants to build software for the work he used to do by hand.", view: "about" };
  }
  if (/\b(fleets?|dispatch|routing|drivers?|operations|work history|resume|experience)\b/.test(text)) {
    return { text: EXPERIENCE.slice(0, 2).map(({ org, points }) => org + " — " + points[0]).join("\n\n"), view: "resume" };
  }
  if (/\b(master\w*|degree|education|school|wgu|study\w*)\b/.test(text)) {
    return { text: EDUCATION.map(({ degree, school, dates }) => degree + ", " + school + " · " + dates).join("\n\n"), view: "resume" };
  }
  if (/\b(projects?|built|builds?|shipped|portfolio|apps?)\b/.test(text)) {
    return { text: PROJECTS.slice(0, 3).map(({ name, blurb }) => name + " — " + blurb).join("\n\n"), view: "projects" };
  }
  if (/\b(code|coding|software|skills?|stack|languages?|python|java|javascript|sql|git|react|certif\w*)\b/.test(text)) {
    return { text: "Abrham’s engineering toolkit includes " + SKILLS.Engineering.join(", ") + ". He has shipped a Chrome extension, a React trading journal, and a native Android app.", view: "projects" };
  }
  if (/\b(abrham|about (him|you)|background|based|las vegas)\b/.test(text)) {
    return { text: PROFILE.tagline + " Abrham is based in " + PROFILE.location + " and is completing a master’s in AI software engineering.", view: "about" };
  }

  return { text: "Try asking about Abrham’s projects, fleet operations, education, or hiring. For anything else, you can reach Abrham directly.", view: "contact" };
}
