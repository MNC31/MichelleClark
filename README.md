# What is This?
This is the source code for a website portfolio for Michelle Clark.
A portfolio website built as a walkable, retro strip mall. Each "store" is its own page or project.

Go to: https://michelleclark.vercel.app/ to view the active website

## Folder structure

```text
/
├── homepage.html              # The mall corridor (entry point of the site)
├── homepageStyle.css          # Styles for the homepage
├── mall.js                    # Sideways walking, directory, and static overlay
│
├── assets/                    # Shared media and source files
│   ├── images/                # Site images (headshot, textures, etc.)
│   ├── 3DprojectMedia/      # Renders, screenshots and videos of 3D work
│   ├── models/                # 3D model files
│   └── processing codes/      # Processing / p5.js sketches
│       ├── project1/
│       ├── project2/
│       ├── project3/
│       ├── project4/
│       ├── project5/
│       ├── project6/
│       └── startingPoint/
│
└── stores/                    # One folder per store (page) in the mall
    ├── informationStore/      # Information Booth: about me
    │   ├── information.html
    │   ├── informationStyle.css
    │   ├── information.js             # Draggable corkboard papers
    │   ├── informationRoom3D.css      # 3D room styling
    │   └── informationRoom3D.js       # 3D room: board, newspaper stand, desk
    │
    ├── internetStore/         # Internet Shack: Media Arts 213 projects
    │   ├── mediart213.html
    │   ├── mediart213Style.css
    │   ├── mediart213Desktop.js       # Desktop windows and apps
    │   ├── mediart213Room3D.css
    │   ├── mediart213Room3D.js        # 3D desk and computer scene
    │   ├── memoriesLaunch.js
    │   ├── memoriesPlayer.html
    │   └── Projects/
    │       ├── week1.html             # Future Vision
    │       ├── week1Style.css            
    │       └── A2/                    # Older version of the site (A2 Future Telling)
    │           └── ...                # Mirrors the main layout; paths are relative to A2
    ├── toyStore/             # Block's Toy Store: 3D modeling class projects
    │   ├── toy.css
    │   ├── toy.html
    │   └── toy.js
    └── videoStore/           # Video Rental: Computer Graphics class projects
        ├── video.css
        ├── video.html
        └── video.js
```

## How it fits together

- **Homepage:** `homepage.html` links to each store in `stores/`.
- **Stores:** each folder in `stores/` is self-contained, with its own HTML, CSS and JS.
- **Assets:** shared images, models and sketches live in `assets/` so any store can use them.
- **Old version:** `stores/internetStore/Projects/A2/` is an archived earlier version of the site. It opens inside the "A2 Future Telling" app on the Internet Shack desktop.

## Running locally

The 3D rooms use ES modules, so open the site through a local server instead of double-clicking the HTML files.

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/homepage.html`.

## Tech

HTML, CSS, JavaScript, [Three.js](https://threejs.org/) (loaded from a CDN), Processing / p5.js.

# Credits
The site was created by Michelle, Various open source examples, and with help from Perplexity AI.
Various other help is from the templates given in DKU Fall 2026 Class MEDIART 213.

### Last Updated December 8, 2026