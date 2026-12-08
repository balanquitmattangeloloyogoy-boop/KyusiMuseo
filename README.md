# KYUSI MUSEO
## GitHub Collaboration Guide for Developers

### Introduction

Hello, team!

Since we are three developers working on the **KyusiMuseo website**, we will use **GitHub and Visual Studio 2026** to work together.

Each developer will have their own branch to make changes without affecting the main project. This will help us organize our work, avoid errors, and prevent problems when combining our code.

Our GitHub Repository:

https://github.com/balanquitmattangeloloyogoy-boop/KyusiMuseo

---

## PART 1: TASK ASSIGNMENTS

We will divide the work into two main groups. One developer will handle the homepage and other pages, while two developers will handle the five museum pages because they require more work.

### Developer 1 (NUCOS) — Homepage and Other Pages

**Assigned Branch:** `feature/home-pages`

**Tasks:**
1. Create and improve the homepage design.
2. Manage the navigation bar and its links.
3. Improve the Featured Museums carousel.
4. Create and design the About Us page.
5. Create and design the Bibliography page.
6. Create and design the Contacts page.
7. Manage the overall website colors and design.
8. Make sure the assigned pages work properly on computers and mobile devices.
9. Fix errors related to the assigned pages.

### Developer 2 (BALANQUIT) — Museum Pages (Group A)

**Assigned Branch:** `feature/museum-group-a`

**Assigned Museums:**
1. Quezon Memorial Shrine / Museo ni Manuel L. Quezon
2. Tahanan ni Manuel L. Quezon
3. Presidential Car Museum

**Tasks:**
1. Create a separate page for each assigned museum.
2. Add the museum's history and background.
3. Add important information about the museum.
4. Add clear and appropriate museum pictures.
5. Organize the information so visitors can easily read it.
6. Add the sources used for the museum information.
7. Make sure the museum pages work properly.
8. Test and fix errors in the assigned pages.

### Developer 3 (GRAGASIN) — Museum Pages (Group B)

**Assigned Branch:** `feature/museum-group-b`

**Assigned Museums:**
1. Bahay Modernismo
2. Tandang Sora Women's Museum

**Tasks:**
1. Create a separate page for each assigned museum.
2. Add the museum's history and background.
3. Add important information about the museum.
4. Add clear and appropriate museum pictures.
5. Organize the information so visitors can easily read it.
6. Add the sources used for the museum information.
7. Make sure the museum pages work properly.
8. Test and fix errors in the assigned pages.
9. Help Developer 2 with shared museum features when needed.

**Important:** Developers 2 and 3 should communicate when working on the museum section to make sure the pages have a similar design.

---

## PART 2: HOW TO JOIN THE GITHUB REPOSITORY

### Step 1: Create a GitHub Account

1. Open https://github.com
2. Create an account if you do not have one.
3. Log in to your GitHub account.

### Step 2: Accept the Invitation

1. Wait for the invitation from the project owner.
2. Open your GitHub notifications or email.
3. Accept the invitation.
4. Open the KyusiMuseo repository.

**Note:** This repository is public, so anyone can view and clone it. You do not need a repository invitation just to access the code. However, only approved collaborators can push changes directly to the repository.

---

## PART 3: HOW TO OPEN THE PROJECT IN VISUAL STUDIO 2026

### Step 1: Clone the Repository

1. Open Visual Studio 2026.
2. Click **Clone a repository**.
3. Copy and paste this repository link:

   https://github.com/balanquitmattangeloloyogoy-boop/KyusiMuseo

4. Choose an empty folder on your computer.
5. Click **Clone**.
6. Wait for the project to finish downloading.

### Step 2: Open the Project

1. Find the KyusiMuseo solution file (`.slnx` or `.sln`, depending on the version included in the repository).
2. Open the solution file using Visual Studio 2026.
3. Wait for the project to load and restore any required packages.
4. Run the project using `Ctrl + F5` to check if it works.

If the project does not run, inform the team before making changes.

---

## PART 4: HOW TO CREATE YOUR OWN BRANCH

A branch is a separate place where you can work on your assigned tasks without directly changing the main project.

### Steps:

1. Open the KyusiMuseo project in Visual Studio.
2. Make sure you are on the `master` branch.
3. Click **Git → New Branch**.
4. Enter your assigned branch name.
5. Make sure the new branch is created from `master`.
6. Click **Create Branch**.

### Branch Assignments

| Developer | Branch Name |
|---|---|
| Developer 1 | `feature/home-pages` |
| Developer 2 | `feature/museum-group-a` |
| Developer 3 | `feature/museum-group-b` |

**Important:** Always check your current branch before editing the project. Do not make changes directly to `master`.

---

## PART 5: HOW TO SAVE AND UPLOAD YOUR WORK

After finishing your assigned task, follow these steps.

### Step 1: Save Your Files

1. Save all the files you edited.
2. Make sure there are no errors in your code.
3. Run the website to test your changes.

### Step 2: Commit Your Changes

1. Click **Git → Git Changes**.
2. Review the files you changed.
3. Write a short commit message.

Examples:
- `Updated homepage design`
- `Added Que

---

## CURRENT PROJECT STRUCTURE AND PRE-PUBLISH CHECKLIST (NOVEMBER 2026)

### Technology and local setup
- Visual Studio 2026; ASP.NET MVC 5 on **.NET Framework 4.7.2** (not ASP.NET Core).
- Open the KyusiMuseo solution, restore NuGet packages, build in **Release**, and test in the browser.
- The shared Razor layout is `KyusiMuseo/Views/Shared/_Layout.cshtml`. It owns the common navigation, styles, and footer.
- `Controllers/HomeController.cs` handles landing/informational pages.
- `Controllers/MuseumsController.cs` handles museum routes. Its `GetMuseum` helper resolves catalog entries and returns the appropriate view.
- `Models/MuseumCatalog.cs` contains museum metadata; `Views/Museums/` contains the Razor exhibit pages.

### Exhibition CSS and JavaScript
- Keep museum-specific design changes in the corresponding CSS under `KyusiMuseo/Content/`; avoid editing `Site.css` or shared museum UX CSS for a single-page defect.
- `Scripts/presidential-car-museum.js` controls the Presidential Car Museum gallery. Vehicle names, descriptions, years, images, and specifications are read from `Views/Museums/PresidentialCarMuseum.cshtml`.
- The CSS files contain multiple historical overrides from iterative design work. **Do not remove or reorder them without browser regression testing**; later selectors may intentionally override earlier ones.
- When a stylesheet changes, update its version query string in the associated view to prevent a stale browser cache.

### Comments and coding style
- Comment the **purpose** of controllers, gallery state/conditions, external integrations, and unusual CSS overrides; avoid commenting every routine line.
- Keep related edits inside the correct museum stylesheet and use clear section headings in longer files.
- Avoid new inline styles and scripts when a feature already has a dedicated CSS or JavaScript file.
- Preserve existing URLs, carousel controls, quiz/passport behavior, modal controls, and responsive layouts during cleanup.

### Before publishing
1. Pull the latest `master`, resolve any uncommitted changes, and restore NuGet packages.
2. Switch to **Release** configuration and run **Build > Rebuild Solution**.
3. Test all museum pages and floor/room routes at desktop, laptop, and phone widths.
4. Test all 16 Presidential Car Museum entries, image loads, controls, popups, and car switches.
5. Test navigation, burger menu, hover effects, image lightboxes, embedded YouTube content, and external citation links.
6. Test each museum's quiz: correct answers, failed attempt, retake, pass threshold, passport award, and previously earned stamp.
7. Verify images, icon paths, fonts, and capitalization on the deployed host (not just `localhost`).
8. Publish with a **Release** profile. `Web.Release.config` currently removes the compilation debug attribute.
9. Review any secrets, connection strings, source maps, error pages, and server logging before making the deployment public.
10. Re-test using the **actual hosted URL**. Browser-local passport progress on `localhost` does not automatically transfer to the hosted domain.

### Audit status
- Code structure/documentation review and safe comments have been added to the repository.
- The Shrine hero contained a stray literal character after an image div; this was removed.
- **Not yet verified:** successful Release build, MVC view compilation, exact UI appearance on every screen size, accessibility, and deployment to a hosting service. The website is **not yet certified ready to publish** until these tests pass.

### CSS AND JAVASCRIPT FORMATTING AUDIT — NOVEMBER 25, 2026
The following stylesheets have been normalized for readability **without reordering rules or changing CSS selector/value tokens**: `Site.css`, `presidential-car-museum.css`, `quezon-memorial.css`, `quezon-room-1.css`, `quezon-room-2.css`, `Heritage.css`, `LowerFloor.css`, `BahayModernismo.css`, `kyusi-museum-ux.css`, and `kyusi-room-experience.css`.

The main `presidential-car-museum.js` and `e-qc-experience.js` scripts were spaced into more readable statements and given section comments explaining navigation, gallery controls, quiz flow, stamp persistence, and overlay events. JavaScript syntax checks passed after edits.

**Important:** This was a formatting/documentation pass, **not** an architectural rewrite or a guarantee that all duplicate CSS declarations have been eliminated. Historical style overrides remain in their existing order to protect the approved Figma designs. Full browser regression and a successful Visual Studio Release build are still required before deployment. Two very large stylesheets could not be re-read in full through the GitHub file reader after commit; their token-preservation checks passed before upload.

Recommended quick regression: homepage navbar and mobile burger; Shrine Room 1 and 2 video, modals and galleries; Heritage upper/lower layouts; all 16 Presidential Cars transitions; Bahay Modernismo; E-QC quizzes, retake and stamps.
