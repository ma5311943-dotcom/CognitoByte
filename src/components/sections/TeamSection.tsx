import { Code2, Network, Palette, Workflow } from "lucide-react";

const TEAM = [
  {
    name: "Rasheed",
    role: "Networking Expert",
    bio: "Designs and secures the network and server infrastructure behind our client deployments.",
    icon: Network,
    accent: "bg-cyan-600",
    skills: ["Networking", "Infrastructure", "Security"],
  },
  {
    name: "Muhammad Ilyas",
    role: "Full-Stack Web App Developer",
    bio: "Ships production web applications with Next.js 14, React, the MERN stack, and TypeScript.",
    icon: Code2,
    accent: "bg-brand-600",
    skills: ["Next.js 14", "React", "MERN"],
  },
  {
    name: "Hassan",
    role: "Automation Expert & Engineer",
    bio: "Builds n8n pipelines, AI agents, and API integrations that remove manual work for good.",
    icon: Workflow,
    accent: "bg-indigo-600",
    skills: ["n8n", "AI Agents", "APIs"],
  },
  {
    name: "Mudassir",
    role: "Graphic Designer",
    bio: "Crafts the brand identities, UI graphics, and visual assets used across our products.",
    icon: Palette,
    accent: "bg-amber-600",
    skills: ["Branding", "UI Design", "Graphics"],
  },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
}

export function TeamSection() {
  return (
    <section className="section-padding bg-[#dfe8fa] border-y border-slate-200">
      <div className="container-tight">
        <div className="text-center mb-16">
          <div className="label-tag mb-4 mx-auto w-fit">Our Team</div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">
            The People Behind CognitoByte
          </h2>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto">
            A small senior team covering engineering, automation, infrastructure, and design — so every project ships end to end.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TEAM.map((member) => {
            const Icon = member.icon;
            return (
              <div
                key={member.name}
                className="group bg-white border border-slate-200 rounded-2xl p-6 text-center hover:border-brand-300 hover:-translate-y-1 transition-all duration-300 hover:shadow-lg"
              >
                <div className="relative mx-auto mb-5 h-16 w-16">
                  <div
                    className={`flex h-full w-full items-center justify-center rounded-2xl ${member.accent} text-xl font-black text-white shadow-sm`}
                  >
                    {initials(member.name)}
                  </div>
                  <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white shadow-sm">
                    <Icon className="h-3.5 w-3.5 text-brand-600" />
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 transition-colors group-hover:text-brand-600">
                  {member.name}
                </h3>
                <p className="mt-1 mb-3 text-xs font-semibold uppercase tracking-wider text-brand-700">
                  {member.role}
                </p>
                <p className="mb-5 text-sm leading-relaxed text-slate-600">{member.bio}</p>

                <div className="flex flex-wrap justify-center gap-2">
                  {member.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
