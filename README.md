# sherab.org

Purpose
*******

This README provides setup instructions, basic commands, and operational details for managing sherab.org which is based on Open edX platform using Tutor.

The `sherab.org <https://sherab.org)>`_ is a service-oriented platform for authoring and
delivering online learning at any scale.  The platform is written in
Python and JavaScript and makes extensive use of the Django
framework. At the highest level, the platform is composed of a
monolith, some independently deployable applications (IDAs), and
micro-frontends (MFEs) based on the ReactJS.

This repository hosts the monolith at the center which is derived from the Open edX
platform.  Functionally, the sherab.org repository provides two services:

* CMS (Content Management Service), which powers Open WeBuddhist Academy Studio, the platform's learning content authoring environment; and
* LMS (Learning Management Service), which delivers learning content.

Getting Started
***************

Prerequisites
==============

Minimum System Configuration
----------------------------
Ports 80 and 443 should be open. If other web services run on these ports, setup a web proxy.

Hardware:
---------

* Minimum configuration: 4 GB RAM, 2 CPU, 8 GB disk space

* Recommended configuration: 8 GB RAM, 4 CPU, 25 GB disk space

Software:
---------

* Docker (latest version recommended)

* Docker Compose

* Python 3.8+

* pip or pip3

* Tutor (Palm, version 16)

* MySQL (latest vesrsion recommended)

To install Tutor:
-----------------
Download `Docker <https://docs.docker.com/engine/install/>`_ according to the system OS
Download `Docker Compose <https://docs.docker.com/compose/install/>`_ according to the system OS
pip install ‘tutor[full]>=16.0.0,<17.0.0’

Setting Up the Project:
----------------------
Initialize Tutor/ Start all required services:

* tutor local launch # for local installations
  
* tutor dev launch   # for local development installations
  
* tutor k8s launch   # for Kubernetes installation


Configuration (Optional but recommended):
If you run customised Docker images, you need to rebuild them before running launch:

* tutor config save

* tutor images build all # specify here the images that you need to build
  
* tutor local launch

To stop running services:

* tutor local stop

Restarting Services:

* tutor local restart

Running Individual Services:
----------------------------

You can start specific services as needed. Example:

* tutor local start lms

Accessing Open edX:
-------------------

Once started, you can access Open edX at:

* LMS: http://localhost

* Studio (CMS): http://studio.localhost

To create an admin user:

tutor local createuser --staff --superuser admin admin@example.com

Running Migrations:
-------------------

If you make changes to the database, run migrations:

* tutor local run lms ./manage.py migrate

Viewing Logs:
-------------

To see logs for all services:

* tutor local logs -f

To see logs for a specific service, such as lms:

* tutor local logs -f lms

Updating Open edX:
------------------

To update to a new version of Open edX:

* pip install --upgrade tutor-openedx

* tutor local upgrade

Backup and Restore:
-------------------

To back up your data:

* tutor local dump

To restore from a backup:

* tutor local import ./backup.tar.gz

Cloning sherab.org Repo into Tutor:
-----------------------------------

* navigate into '.local/share/tutor/env/build/openedx/themes' for windows and clone

* navigate into '/Users/localuser/Library/Application Support/tutor/env/build/openedx/' for Macos and clone

Command for setting theme as sherab.org:
----------------------------------------

* tutor local do settheme sherab-theme/(your cloned folder name)

Design system (shared LMS and Studio styling):
----------------------------------------------

The Django pages of LMS and Studio share one set of design tokens: colours,
fonts, font sizes, weights, spacing, radius, transitions. It is the Django-page
counterpart of brand-openedx's paragon/_variables.scss, which every MFE is
built on: names and values follow that file wherever the theme value plays the
same role.

Files (edit only these two; they are plain CSS with a .scss extension):

* shared/_wba-design-system.scss: the tokens, as CSS variables (--wba-*).

* shared/_wba-fonts.scss: @font-face for DM Sans, Noto Serif Tibetan, Jomolhari.

How they reach the pages:
Each server only serves its own theme folder (LMS: lms/static, Studio:
cms/static; see edx-platform openedx/core/djangoapps/theming/helpers_dirs.py),
so shared/ itself is never served. The theme's Sass build copies the shared
files into both sides through four one-line entry files:
lms/static/sass/wba-design-system.scss, lms/static/sass/wba-fonts.scss,
cms/static/sass/wba-design-system.scss, cms/static/sass/wba-fonts.scss.
The results, lms/static/css/wba-*.css and cms/static/css/wba-*.css, are
generated and not committed (see .gitignore). The build runs in
"tutor images build openedx" (Dockerfile: npm run compile-sass) and, in dev,
in the watchthemes service, but only when an entry file changes (see below).

Dev, first run (after cloning, or after pulling a change to shared/):
the watchthemes service only compiles when it sees an .scss file change; it
does not compile on start, and a git pull on macOS often doesn't reach it
through the Docker mount. Until the theme is compiled once, the wba-*.css files
don't exist, the pages get a 404 for them, and every var(--wba-...) is empty.
Compile once, with the dev stack running:

* docker exec -w /openedx/edx-platform tutor_dev-watchthemes-1 npm run compile-sass-dev -- -T /openedx/themes -t Sherab-theme --skip-default

(Use the theme's folder name after -t if yours differs.) "tutor dev restart
watchthemes" is not enough: it restarts the watcher, which still waits for a
change. This compile also writes the theme's copies of the platform CSS
(lms/static/css/, cms/static/css/studio-main-v1*.css, ...); .gitignore keeps
them out of git, since the image build regenerates them.

Dev, editing: the watcher doesn't watch shared/. After editing a shared file,
re-save one of the entry files, or run the compile command above.

Where they are linked (always as css/wba-*.css through static.url):

* lms/templates/main.html: fonts + tokens, before the other custom_css files.
  Covers almost every LMS page, including the Learning MFE unit iframe.

* lms/templates/footer.html: fonts + tokens again, for main_django.html pages
  (wiki, logout, OAuth authorize).

* lms/templates/certificates/_accomplishment-rendering.html: tokens only
  (certificate.css declares its own size-adjusted fonts).

* cms/templates/base.html and cms/templates/container_chromeless.html:
  fonts + tokens, from Studio's own static/css.

Using a token in any theme CSS file:

* color: var(--wba-color-saffron);

* background: rgba(var(--wba-color-parchment-rgb), 0.85);   (colour with opacity)

Rules for adding or changing a token:

* Same value and role as a brand-openedx variable: use the brand name and value.

* A colour close to a brand colour: use the brand value.

* Spacing or radius that fits the brand scale (4px steps): add the step,
  e.g. --wba-spacing-5: 20px.

* No brand equivalent: a theme token, marked "theme" in the file.

* One-off layout numbers (1px borders, widths) stay as plain values.

Why the font files exist twice (lms/static/fonts, cms/static/fonts):
Browsers only load a font from another domain if the server sends an
Access-Control-Allow-Origin header. LMS and Studio are different domains, and
Tutor serves static files (uWSGI static-map, tutor/templates/.../uwsgi.ini)
without that header, so each side serves its own copy of the font files.
To keep only the LMS copy, a Tutor plugin can add the header for font files
under /static/ on the LMS through the "caddyfile-lms" patch; Studio would then
load the fonts from the LMS and cms/static/fonts could go. This works where
Caddy serves the site; behind another proxy, add the header there.

Checking after a change (DevTools, with Network > Disable cache on):

* The build ran: tutor dev logs -f watchthemes shows the compile without
  errors, and lms/static/css/ and cms/static/css/ hold wba-design-system.css
  and wba-fonts.css with the full content.

* The files open: <LMS>/static/Sherab-theme/css/wba-design-system.css,
  <LMS>/static/Sherab-theme/css/wba-fonts.css,
  <Studio>/static/studio/Sherab-theme/css/wba-design-system.css,
  <Studio>/static/studio/Sherab-theme/css/wba-fonts.css.

* The tokens are on the page: in the Console,
  getComputedStyle(document.documentElement).getPropertyValue('--wba-color-saffron')
  returns #E8873A. For the Studio unit iframe, pick the iframe in the
  Console's context dropdown first.

* Network, filter "wba-": both files load (200) on LMS pages, a Learning unit,
  the instructor dashboard, a certificate (tokens only), Studio pages and an
  authoring unit.

* Network, filter "font": fonts come from each side's own domain, with no
  CORS errors in the Console.

* Inspecting an element shows var(--wba-...) in Styles and the real value in
  Computed.

Additional Resources:
---------------------

Tutor Documentation: https://docs.tutor.edly.io/

Open edX Community: https://open.edx.org/community/
