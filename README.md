# Kyusi Museo

**Kyusi Museo** is an informational website that presents museums and heritage sites in Quezon City. The project provides visitors with digital museum pages, exhibit information, and interactive activities, including museum quizzes, that help them explore the featured museums.

This repository contains the source code for the Kyusi Museo website.

## Project Information

| Item | Details |
|---|---|
| Project name | Kyusi Museo |
| Project type | Informational museum website |
| Framework | ASP.NET MVC 5 |
| Programming language | C# |
| Front-end | HTML, CSS, JavaScript, and Razor |
| Runtime target | .NET Framework 4.7.2 |
| IDE | Microsoft Visual Studio |
| Solution file | `KyusiMuseo.slnx` |

## Featured Museums

The website contains pages and exhibit experiences for these five museums:

1. **Quezon Memorial Shrine / Museo ni Manuel L. Quezon** – presents information about the shrine and its exhibition rooms.
2. **Quezon Heritage House (Tahanan ni Manuel L. Quezon)** – presents the heritage house and its upper- and lower-floor exhibits.
3. **Presidential Car Museum** – presents the collection of presidential vehicles and related information.
4. **Bahay Modernismo** – presents exhibits about modern architecture, design, and related topics.
5. **Tandang Sora Women's Museum** – presents information and exhibits about Tandang Sora and women's contributions to Philippine history.

## Main Website Features

- **Museum information pages** – visitors can explore the featured museums and read their exhibit information.
- **Exhibit and room navigation** – museum pages provide navigation for their available rooms, floors, or exhibit sections.
- **Image galleries and media** – visitors can view images and other media included in the museum pages.
- **Museum quizzes** – each featured museum has a five-question quiz. Visitors need at least 4 correct answers to pass.
- **E-QC Passport** – visitors can earn one digital stamp for each museum by passing its quiz. The five-stamp collection is saved in the browser using local storage.
- **Responsive layout** – the website includes styles intended to support desktop and mobile screen sizes.
- **General information pages** – the website includes pages such as About, Bibliography, and Contacts.

Feature availability and behavior may vary by museum page. Refer to the corresponding Razor views and JavaScript files for the implementation details.

## System Structure

The project follows the Model-View-Controller (MVC) pattern.

| Folder or file | Purpose |
|---|---|
| `KyusiMuseo.slnx` | Visual Studio solution |
| `KyusiMuseo/Controllers/` | Receives page requests and returns the appropriate views |
| `KyusiMuseo/Models/` | Contains the museum data model, homepage view model, and museum catalog |
| `KyusiMuseo/Views/Home/` | Contains the homepage and general information pages |
| `KyusiMuseo/Views/Museums/` | Contains the museum pages, room pages, floor pages, and shared museum sections |
| `KyusiMuseo/Views/Shared/` | Contains the shared website layout and common views |
| `KyusiMuseo/Content/` | Contains project CSS, images, fonts, and other visual assets |
| `KyusiMuseo/Scripts/` | Contains JavaScript for website and museum interactions |
| `KyusiMuseo/App_Start/` | Contains route, filter, and bundle configuration |
| `KyusiMuseo/Web.config` | Contains ASP.NET application configuration |
| `KyusiMuseo/packages.config` | Lists the NuGet packages used by the project |
| `.gitignore` | Lists local and generated files that should not be committed |

Third-party libraries are included in their existing project locations. Their files should be kept separate from project-authored code when making changes.

## How the Website Works

The general request flow is:

1. A visitor opens a page using the website navigation or a direct URL.
2. ASP.NET MVC routing directs the request to the matching controller action.
3. The controller selects the appropriate Razor view. Museum pages can use the shared museum catalog to retrieve museum information.
4. The Razor view displays the page content and references the required stylesheets, images, and scripts.
5. JavaScript handles supported browser interactions, such as exhibit navigation, galleries, quizzes, and E-QC Passport stamp behavior.

### Main Controllers

- **HomeController** – handles the homepage and general information pages.
- **MuseumsController** – handles the museum pages, room pages, floor pages, and compatibility redirects for older page URLs. Its shared museum lookup helper returns a not-found response when a museum entry cannot be found.

### Main Models

- **Museum** – represents the information for a museum, including its slug, name, category, location, description, and image path.
- **MuseumCatalog** – provides the museum entries used by the website.
- **HomeViewModel** – provides the museum collection displayed on the homepage.

### Important JavaScript Files

| File | Main responsibility |
|---|---|
| `Scripts/site.js` | Homepage slideshow and featured content interactions |
| `Scripts/e-qc-experience.js` | Shared quiz and E-QC Passport behavior |
| `Scripts/kyusi-museum-ux.js` | Shared museum-page enhancements and image viewer |
| `Scripts/kyusi-room-experience.js` | Shared room navigation and progress behavior |
| `Scripts/presidential-car-museum.js` | Presidential Car Museum interactions |
| `Scripts/bahay-modernismo.js` | Bahay Modernismo interactions |
| `Scripts/tandang-sora-landing.js` | Tandang Sora museum landing-page interactions |
| `Scripts/tandang-sora-ground-floor.js` | Tandang Sora ground-floor exhibit interactions |
| `Scripts/tandang-sora-second-floor.js` | Tandang Sora second-floor exhibit interactions |
| `Scripts/tandang-sora-data.js` | Shared Tandang Sora exhibit data |

Other scripts support the remaining museum pages and general website interactions. Keep page-specific behavior in the appropriate script and shared behavior in the shared scripts.

## How to Run the Project

### Requirements

- Windows
- Microsoft Visual Studio with the ASP.NET and web development workload
- .NET Framework 4.7.2 Developer Pack or targeting pack
- NuGet package restore support
- IIS Express (included with the Visual Studio web development tools)

### Setup Instructions

1. Open the repository on GitHub.
2. Select **Code**, choose **HTTPS**, and copy the repository URL:

   `https://github.com/balanquitmattangeloloyogoy-boop/KyusiMuseo.git`

3. Open Visual Studio.
4. Select **Git > Clone Repository** and paste the HTTPS URL.
5. Choose a local folder and clone the repository.
6. Open `KyusiMuseo.slnx`.
7. Allow Visual Studio to restore the required NuGet packages.
8. Set the KyusiMuseo web project as the startup project if it is not already selected.
9. Build the solution.
10. Run the project using IIS Express.

If the project reports missing NuGet packages, run package restore and build again. Make sure the .NET Framework 4.7.2 targeting pack is installed.

## Code Organization and Commenting Guidelines

The source code is organized by responsibility so that each part of the website can be located and maintained more easily.

### C# and MVC

- Keep request handling and page navigation in the Controllers folder.
- Keep data structures and shared museum information in the Models folder.
- Keep page markup in the appropriate Razor Views.
- Use clear names for classes, methods, and variables.
- Use XML documentation comments (`///`) for classes or methods when additional explanation is useful.
- Remove unused imports only after checking that the code does not depend on them.

### JavaScript

- Keep page-specific interactions in their corresponding JavaScript files.
- Keep reusable behavior in shared scripts.
- Add comments for complex conditions, event handling, browser storage, and other logic that may not be immediately clear.
- Avoid changing existing element IDs, CSS classes, data attributes, or local-storage keys without checking their references in the views and other scripts.

### CSS

- Keep styles in the relevant stylesheet.
- Use section comments to identify major page areas or components.
- Preserve the order of existing rules unless the affected pages have been checked. Some styles may intentionally override earlier rules to maintain the website's design.
- Test the affected pages at desktop and mobile sizes after making styling changes.

### General Commenting Practice

Comments should explain the purpose of a section or why a particular implementation is needed. They should not simply repeat the code or be added to every line. Keep comments short, clear, and updated when the related code changes.

## Repository Collaboration

To keep the shared repository organized:

1. Check the current branch before editing.
2. Fetch and pull the latest changes from the branch you are working with.
3. Create a separate feature branch for a new task.
4. Keep commits focused on related changes.
5. Use clear commit messages that describe the update.
6. Review the changed files before creating a pull request.
7. Build and test the affected pages before merging changes into `master`.

Do not commit passwords, API keys, personal credentials, local publish profiles, or unnecessary Visual Studio-generated files. If the repository is made public for submission, anyone can view its source code and committed files. Check the repository visibility before sharing it with your professor.

## Testing Checklist

Use this checklist when reviewing the website before submission or after making changes.

- [ ] Restore NuGet packages and build the solution successfully.
- [ ] Open the homepage and check the main navigation.
- [ ] Check the homepage slideshow and featured museum links.
- [ ] Visit each of the five featured museum pages.
- [ ] Check the Quezon Memorial Shrine room pages.
- [ ] Check the Quezon Heritage House upper- and lower-floor pages.
- [ ] Check the Presidential Car Museum exhibit navigation and interactions.
- [ ] Check Bahay Modernismo exhibit interactions.
- [ ] Check Tandang Sora landing page and floor navigation.
- [ ] Test the five-question quiz on each museum page; confirm that 4/5 passes and a lower score does not award a stamp.
- [ ] Test the E-QC Passport stamp collection, browser local-storage persistence, and already-earned stamp message.
- [ ] Check that images, fonts, and media load correctly.
- [ ] Test the layout on desktop and mobile screen sizes.
- [ ] Check the browser console for JavaScript errors.
- [ ] Check that no credentials or private configuration files are committed.

## Project Notes

- The project uses ASP.NET MVC 5 and .NET Framework 4.7.2; it is not an ASP.NET Core application.
- E-QC Passport stamp progress is stored in the visitor's browser local storage. It is not an account-based or server-side passport record.
- The repository contains both project-authored files and third-party libraries. Avoid changing vendor files unless a dependency update is intended.
- A successful source-code review does not replace building and testing the application in Visual Studio.
