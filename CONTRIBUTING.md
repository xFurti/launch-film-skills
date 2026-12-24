# Contributing

Thanks for helping. Two kinds of contribution are especially useful.

**A film made with the skills.** Open an issue with the video, the prompt and what you had to correct by hand. The corrections matter most: they show what the skills still get wrong.

**A module or a fix.** Modules live in `skills/apple-product-video/starter/launch/`. Keep them on React and Remotion only, driven by a `Brand`, and with no other company's name, logo or screens inside.

Before opening a pull request:

1. `npx tsc --noEmit` passes in a project made with `scripts/new-project.sh`.
2. `node skills/apple-product-video/scripts/audit-remotion.mjs <your files>` is clean, or you explain why not.
3. You looked at the rendered film, not only at stills, and listened to it.
4. New sounds, fonts or images have a licence that allows redistribution, and are listed in the credits.

Keep each `SKILL.md` short. Tables and long recipes go in `references/`.
