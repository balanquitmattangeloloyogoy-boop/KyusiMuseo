# Kyusi Museo

Kyusi Museo is an informational website about museums and heritage sites in Quezon City. It is built with **ASP.NET MVC 5**, **C#**, **Razor**, and **.NET Framework 4.7.2**.

Repository: https://github.com/balanquitmattangeloloyogoy-boop/KyusiMuseo

## Project structure

The solution follows the ASP.NET MVC pattern. Keep each type of work in its intended folder.

| Folder / file | Responsibility |
|---|---|
| `KyusiMuseo.slnx` | Visual Studio solution file |
| `KyusiMuseo/Controllers/` | Handles browser requests and selects views |
| `KyusiMuseo/Models/` | Holds museum data models and the shared museum catalog |
| `KyusiMuseo/Views/Home/` | Homepage and general information pages |
| `KyusiMuseo/Views/Museums/` | Museum exhibits, rooms, and floor pages |
| `KyusiMuseo/Views/Shared/` | Shared layout and common page elements |
| `KyusiMuseo/Content/` | Project stylesheets, images, fonts, and icons |
| `KyusiMuseo/Scripts/` | Project JavaScript for page interactions |
| `KyusiMuseo/App_Start/` | MVC route, filter, and bundle setup |
| `KyusiMuseo/Web.config` | ASP.NET application configuration |
| `.gitignore` | Excludes local and generated files from Git |

Third-party libraries such as Bootstrap, jQuery, and Modernizr are kept in their existing locations. Do not rename or edit vendor files as part of routine project cleanup.

## How the application works

1. A visitor opens a page URL.
2. ASP.NET MVC routing maps the URL to a controller action.
3. The controller returns the matching Razor view. Museum pages use the shared museum catalog where applicable.
4. The view renders the page and loads its required CSS and JavaScript.
5. Browser-side scripts handle interactions such as navigation, exhibit galleries, quizzes, and E-QC Passport stamps.

### Main controllers and models

- `HomeController`: homepage and general informational pages.
- `MuseumsController`: museum, room, and floor routes. The shared `GetMuseum` helper looks up museum metadata and returns a 404 response when a catalog entry is not found.
- `Museum`: data model for one museum.
- `MuseumCatalog`: shared list of museum entries.
- `HomeViewModel`: data passed from the home controller to the homepage view.

### Important interactive features

- `Scripts/e-qc-experience.js`: shared museum quiz and E-QC Passport stamp behavior.
- `Scripts/kyusi-museum-ux.js`: shared museum-page enhancements and exhibit image viewer.
- `Scripts/kyusi-room-experience.js`: shared room navigation and progress behavior.
- `Scripts/presidential-car-museum.js`: Presidential Car Museum interactions.
- `Scripts/bahay-modernismo.js`: Bahay Modernismo exhibit interactions.
- `Scripts/tandang-sora-*.js`: Tandang Sora museum and floor interactions.
- `Scripts/site.js`: homepage slideshow and featured content interactions.

Keep page-specific code in its corresponding script and stylesheet. Do not move shared behavior into a page-specific file without checking all pages that use it.

## Development setup

1. Install Visual Studio with the ASP.NET and web development workload.
2. Clone this public repository using the HTTPS URL above.
3. Open `KyusiMuseo.slnx` from the repository root.
4. Allow NuGet packages to restore.
5. Set the web project as the startup project if it is not selected automatically.
6. Build the solution and run it with IIS Express.
7. Before publishing, build in **Release** mode and test the hosted website.

This is an ASP.NET MVC 5 application on **.NET Framework 4.7.2**. It is not an ASP.NET Core project.

## Team collaboration

Each developer should work on an assigned feature branch rather than committing unfinished changes directly to `master`.

| Developer | Main responsibility | Suggested branch |
|---|---|---|
| Developer 1 | Homepage and general information pages | `feature/home-pages` |
| Developer 2 | Quezon Memorial Shrine, Quezon Heritage House, and Presidential Car Museum | `feature/museum-group-a` |
| Developer 3 | Bahay Modernismo and Tandang Sora Women's Museum | `feature/museum-group-b` |

Before starting a task:
1. Fetch and pull the latest changes from the target branch.
2. Create or switch to the correct feature branch.
3. Check the current branch before editing.
4. Keep each commit focused and use a clear message.

Before opening a pull request:
1. Review the changed files.
2. Build and test the affected pages.
3. Check that no unrelated files or local settings were included.
4. Explain what changed and what testing was completed.

The repository is public, so anyone can view and clone it. Only collaborators with the required permissions can push directly or merge pull requests.

## Code style and comments

- Use four spaces for indentation and keep related code together.
- Use clear, consistent names for classes, methods, variables, and files.
- Use XML documentation comments (`///`) for public C# classes or methods when their purpose is not obvious.
- Use short section comments to explain JavaScript responsibilities, complex conditions, state changes, event handling, and browser storage.
- Add CSS comments for major sections and unusual overrides that would otherwise be difficult to understand.
- Comments should explain the purpose or reason behind code; do not add comments to every routine line or simply repeat what the code says.
- Remove unused imports and code only after checking references and project-file entries.
- Keep third-party libraries separate from project-authored code.
- Preserve existing URLs, view names, element IDs, CSS classes, localStorage keys, event handlers, and asset paths unless all related references have been checked.
- The museum stylesheets contain historical design overrides. Do not reorder or delete CSS rules without checking the affected pages in a browser.
- Avoid broad formatting changes to large Razor or CSS files when the purpose is only to add comments.

## Pre-submission and regression checklist

- [ ] Restore NuGet packages and rebuild the solution in Release mode.
- [ ] Open the homepage and check the main navigation, slideshow, featured museum carousel, and mobile menu.
- [ ] Visit all five museum experiences.
- [ ] Check the Quezon Memorial Shrine room pages and the Quezon Heritage House upper/lower floor pages.
- [ ] Check all 16 Presidential Car Museum entries and their controls.
- [ ] Test Bahay Modernismo and Tandang Sora floor navigation and exhibit interactions.
- [ ] Test quizzes, passing and failing scores, retakes, passport stamps, and previously earned stamps.
- [ ] Check images, fonts, videos, and external links on the deployed host.
- [ ] Test desktop and mobile screen sizes.
- [ ] Review browser console errors and server errors.
- [ ] Confirm that no passwords, API keys, publish profiles, or other secrets are committed.

## Cleanup and verification notes

The repository cleanup branch includes a focused C# organization pass: the homepage view-model filename was corrected to `HomeViewModel.cs`, the project compile entry was updated, and an unused empty content class was removed. Comments and formatting were also improved in selected controllers, models, application startup files, and page scripts.

This is not a claim that every file has been fully audited. The project still requires a Visual Studio Release build and browser regression testing. A source review alone cannot confirm that every Razor view, image, interaction, and deployed page works correctly.
