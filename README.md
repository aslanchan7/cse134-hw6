# Install Dependencies

Node Version: `v26.14.0`

Generated Output Folder: `/dist`

```
npm install
npm run build
npm run preview
```

## Rebuild checks

**Part 1:** 

The shared layout is `src/layouts/Layout.astro` (footer in `src/components/Footer.astro`, and header in `src/components/Header.astro`). 

Editing it changes every page:
- https://aslan-cse134-hw6.netlify.app/
- https://aslan-cse134-hw6.netlify.app/mariposa/
- https://aslan-cse134-hw6.netlify.app/athenaeum/
- https://aslan-cse134-hw6.netlify.app/way-of-feng-shui/

**Part 2:** 

The collection source is `src/data/projects/`. Adding a new Markdown file there and rebuilding changes:
- the index: https://aslan-cse134-hw6.netlify.app/#projects
- detail page: https://aslan-cse134-hw6.netlify.app/<file-name>/

## Portfolio Walkthrough

**Q1:**
My site is for game studio recruiters. Recruiters may want to see what projects I have worked on so they enter my page and can immediately go to the Projects section through
the header or the button on the hero section. From there, they can click on a project card which allows them to read my contributions and other details about the project.

From the homepage, the most important links that a visitor might visit are the project details links. These can be accessed by clicking on the project cards.

I placed a Web Component linked to GitHub in the Mariposa project details. Ideally I would add one for each project however some of my projects have private GitHub repos. 
This allows recruiters/visitors to see if a project is still being worked on and gives them an easy way to access and quickly preview the repo.

`src/layouts/Layout.astro` defines the shared layout. `src/pages/index.astro` and `src/pages/[slug].astro` define the page content. All files under `src/components` defines the components.

At build time, Astro turns the Markdown files into plain HTML pages with the header, footer and project text. In the browser, the component fetches the commits from GitHub's API and shows them.

**Q2:**

I tested https://aslan-cse134-hw6.netlify.app/mariposa/.

Success: the panel said "Loading…" and then showed the latest commits with the author and time.
Blocked: I set DevTools Network to Offline and clicked Refresh. The panel showed an error message and a "Try again" button instead of commits.
Unblocked and retried: I turned Offline off and clicked "Try again." The commits showed up without reloading the page.
JavaScript off: the project text, nav and heading still showed, with a plain link to the repo's commits on GitHub in place of the live list. The count dropdown was hidden.

**Q3: (A. Static Rendering)**

I chose https://aslan-cse134-hw6.netlify.app/mariposa/.

The HTML is generated at build time. When `npm run build` runs, the `[slug].astro` file turns the corresponding Markdown file into a pure HTML file. Before JS runs, the visitor can see
the header, footer, and all the project write-up. They will also see a plain link to the repo's commits on GitHub. The custom web component can only be seen after JS runs.

**Q4: (C)**

If I had many more projects that made it difficult for the visitor to scan through all my projects then I would look to add a filter and a sort feature. The filter feature should help visitors 
find projects made with a certain technology such as Unity or Unreal, and the sort feature should help the visitors sort by newest, title, etc.

To make this happen, I would need to add a new field to my Markdown files to include a project date so that visitors would be able to sort by year. I would then need to add some HTML and JS to `index.astro` 
for the new filter and sort features. For the JS, I would need to listen for changes on the dropdown menus for the filter and sort and then hide and re-order the cards depending on the options selected.

**Q5:**

I ran the given prompt on the `load()` method of `src/scripts/repo-activity.js`:

AI review

![Screenshot of AI code review](ai-code-review.png)

The AI review recommended me to separate the error catching for network requests (fetching from GitHub) and rendering. It describes where in the code it does this in the screenshot above. 

I think that makes a lot of sense in terms of maintainability because other developers might be very confused if they see an error message due to GitHub on the website when in fact it is nothing to do with GitHub failing and 
instead is an error within the `render()` method. So I would adopt this change. Before committing this change, I would test the web component again to ensure it retains its original functionality. That means I will test it 
succeeding, then testing it again with JS disabled and then finally re-enabling JS and retrying. If all of that functionality works, then I would add a temporary error in the `render()` portion of the code. This should give 
me a different error message. If that works then I would be ready to make the change.