# AccessAtlas

An explainable campus route planner that adapts to lift outages, rain closures and maintenance. It helps a traveler compare routes against selected step, slope and width preferences.

## Run locally

Install Node.js 18 or later. From this folder run:

```sh
npm start
```

Open http://127.0.0.1:4173 in Chrome. No dependencies or AWS credentials are required for the local demo.

```sh
npm test
npm run build
```

The build produces a static site in `dist/`. Tests cover route constraints, disruptions, alternatives and disconnected paths.

## Demo walkthrough

1. Choose **Normal day**, West Gate, Engineering Lab and Step-free. Calculate the route.
2. Choose **Lift outage**. The map changes and the summary explains which link closed.
3. Choose **Compare alternative** to see another feasible route when one exists.
4. Report a closure, then open **Path reports** to reopen it or export the current conditions as JSON.
5. Try **Rain detour** or **Low slope** to see how the constraints affect the result.

## How it works

`public/core.js` runs Dijkstra’s algorithm on a small undirected graph. Links have distance, slope, width and optional steps or lift attributes. The selected profile filters links and estimates travel time. The planner removes closed links, then finds a minimum estimated-time path. The explanation identifies closed links on the normal preferred route. Alternatives are found by excluding each primary link in turn and selecting the fastest resulting route.

The interface is plain HTML, CSS and JavaScript. Reports and scenario changes are stored in browser local storage. The graph and all conditions are synthetic. The profiles are illustrative preferences, not an accessibility certification. Travel times are estimates. Real use requires surveyed paths, verified live reports, accessibility review and testing with disabled travelers. Reports are not shared between devices.

## AWS Amplify Hosting

`amplify.yml` runs the tests and builds `dist/` for static hosting. To deploy, connect a repository containing this folder’s contents to AWS Amplify Hosting and use the included build settings. If the project is in a monorepo, configure its application root in Amplify. Review AWS pricing and account settings before enabling hosting. No cloud resources were provisioned by this project creation.

## Hackathon preparation

See [HACKATHON.md](HACKATHON.md) for the submission checklist and demo script. Confirm the current rules and eligibility before submitting.
