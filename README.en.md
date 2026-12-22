[Українська](README.md) · [Русский](README.ru.md) · **English** · [中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

# Life Skill Tree

A career navigator shaped like an MMORPG talent tree. Grade 9 sits at the centre of the circle; around it come rings for high school, vocational school, college, university, master's and doctorate, and the professions sit on the outer edge. Mark what you can already do, pick a goal profession, and see the path to it: what to learn, roughly how many years it takes, and what it pays in the country you choose.

The database currently holds 529 professions, 551 skills and 30 countries. The site is available in Russian, Ukrainian, English, Chinese, Japanese and Korean; pick the language in the top right corner.

## How to open it

- **Online:** https://legboss.github.io/Life-skill-tree/
- **Locally:** download the repository and double-click `site/index.html`. Internet is only needed for fonts.

## How it works

```
data/                 the whole database, plain JSON files
  levels.json         education rings and their length in years
  skills.json         skills: what to learn, level, prerequisites
  professions.json    professions and their salary factor
  countries.json      countries, average salary, per-profession adjustments
  salary-sources.json open salary sources for automatic collection
  i18n/ui.json        interface text in all languages
  i18n/<lang>.json    translations of skills, professions, levels and countries (ru, en, zh, ja, ko)
site/
  index.html          the page itself
  data.js             built from data/ by the command below; do not edit by hand
tools/
  build.mjs           validates the database and builds site/data.js
  update-salaries.mjs collects salaries with a local AI model
```

All you need is Node.js 18 or newer; no packages to install.

```
node tools/build.mjs           validate the database and build site/data.js
node tools/build.mjs --check   validate only
```

Every change to the database is checked automatically: GitHub runs the same validation on each pull request. It catches typos in ids, references to missing skills, cycles and paths that don't run outward from the centre, and it warns about untranslated skills and professions. After a merge into `main` the site is published automatically.

## Contributing

Anyone can add a step to a profession, add a new profession, or fix a salary or a translation. If you'd rather not touch the files, just open an Issue using the "Запропонувати крок до професії" (Propose a step to a profession) template. Details with an example: [CONTRIBUTING.md](CONTRIBUTING.md) (in Ukrainian; [Russian version](CONTRIBUTING.ru.md)).

The database's primary language is Ukrainian: names and descriptions in `data/` are written in Ukrainian. When you add a skill or profession you can add its translation to `data/i18n/<lang>.json` right away, or leave it: the build will list what's missing and someone will translate it.

## Salaries and AI

A profession's salary is the country's average multiplied by an approximate factor. Where exact figures are known, they are stored in `countries.json` under `salaries` and override the estimate.

They can be collected automatically with a local model (Ollama, LM Studio and so on):

```
node tools/update-salaries.mjs UA
```

or `update-salaries.bat` on Windows. The script reads the pages listed in `salary-sources.json`, asks the model to extract figures together with an exact quote, and keeps only the figures whose quote really appears on the page. The result is first saved as a proposal in `data/salary-proposals/`; you review it, and only then does `--apply` move the figures into the database.

## Roadmap

- Character card: level and class based on the skills you've marked, achievements.
- A phone-friendly version.
- Quests: each skill broken into small tasks.

## License

Code: MIT (`LICENSE`). Data in `data/`: CC BY-SA 4.0 (`data/LICENSE.md`). You may use and change it freely as long as you credit the source and share your changes under the same terms.
