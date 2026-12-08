# Kyusi Museo

An informational website about museums and heritage sites in Quezon City, built with ASP.NET MVC 5, C#, and .NET Framework 4.7.2.

## Project structure

The solution uses the standard ASP.NET MVC separation of responsibilities:

| Location | Purpose |
|---|---|
| `Controllers/` | Receives browser requests and selects the page to display |
| `Models/` | Holds the data structures and museum catalog |
| `Views/Home/` | Homepage and general informational pages |
| `Views/Museums/` | Museum exhibits, rooms, and floor pages |
| `Views/Shared/` | Shared layout and common page elements |
| `Content/` | Stylesheets, fonts, icons, and images |
| `Scripts/` | Page interactions, galleries, quizzes, and shared behavior |
| `App_Start/` | MVC route, filter, and bundle configuration |

## Main application flow

1. A visitor opens a URL in the browser.
2. ASP.NET MVC routing sends the request to the matching controller action.
3. The controller returns a view. Museum pages use `MuseumCatalog` to load shared museum information where applicable.
4. The Razor view displays the page and loads its required CSS and JavaScript.
5. Browser-side scripts handle interactions such as navigation, exhibit galleries, quizzes, and E-QC Passport stamps.

### Main controllers and models

- `HomeController`: homepage and general informational pages.
- `MuseumsController`: museum pages, room pages, floor pages, and compatibility redirects for older URLs.
- `Museum`: the data model for a museum entry.
- `MuseumCatalog`: the list of museum entries used by the application.
- `HomeViewModel`: data passed to the homepage view.

## Development setup

1. Install Visual Studio with ASP.NET and web development support.
2. Open `KyusiMuseo.slnx` from the repository root.
3. Allow NuGet packages to restore.
4. Select the project as the startup project if Visual Studio does not select it automatically.
5. Build the solution, then run it with IIS Express.
6. Before publishing, switch to the Release configuration and test the hosted website.

The web project targets **.NET Framework 4.7.2** and uses **ASP.NET MVC 5**. It is not an ASP.NET Core project.

## Code organization guidelines

- Keep request handling and navigation in controllers; keep page markup in Razor views.
- Put shared museum information in the model/catalog instead of duplicating it across controllers.
- Keep page-specific styling and interactions in the matching CSS and JavaScript files.
- Use clear, consistent names for classes, methods, variables, and files.
- Use four spaces for indentation and keep related code blocks together.
- Add comments to explain why complex logic exists, important conditions, data persistence, and non-obvious workarounds. Avoid comments that simply repeat the code.
- Do not reformat or reorder large historical CSS sections without checking the affected pages in a browser. Later CSS rules may intentionally override earlier rules.
- Do not remove existing routes, element IDs, CSS classes, storage keys, or event handlers during cleanup unless all references have been checked.
- Keep third-party libraries (such as Bootstrap and jQuery) separate from project-authored scripts.

## Git collaboration

- Create a feature branch for each task. Do not commit unfinished work directly to `master`.
- Pull the latest target branch before starting work.
- Keep commits focused and use clear messages, for example: `docs: clarify project structure` or `refactor: clean up museum catalog model`.
- Review changed files and test the affected pages before opening a pull request.
- Do not commit Visual Studio user settings, build output, publish profiles, passwords, API keys, or other secrets.

## Pre-submission checklist

- [ ] Restore NuGet packages and rebuild the solution in Release mode.
- [ ] Open the homepage and check the main navigation and mobile menu.
- [ ] Visit each museum page and its room/floor pages.
- [ ] Check images, fonts, videos, and external links on the deployed host.
- [ ] Test galleries, carousels, modals, quizzes, and E-QC Passport stamp persistence.
- [ ] Check the pages at desktop and mobile widths.
- [ ] Review browser console errors and server errors.
- [ ] Confirm that no secrets or local publish settings are committed.

> **Testing note:** A successful code review does not replace a Visual Studio Release build and browser regression test. Those checks must be completed on the current project before treating a release as verified.
