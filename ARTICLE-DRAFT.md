# When a campus lift closes, where should the route go?

Imagine a student crossing campus between a lecture and a lab. The shortest familiar route uses a lift between two levels. On the day the lift is unavailable, a navigation tool that still recommends that route leaves the student to discover the problem at the lift. A longer route may be usable, but only if its slopes, widths and steps fit the traveler’s needs.

AccessAtlas is a prototype that explores how a campus route planner could respond to that situation. It uses a small simulated network to show how a closure changes a route and to explain the reason for a detour. The goal is to make route decisions easier to inspect and discuss with campus accessibility teams.

## Exploring the prototype

The planner lets a visitor choose a starting point, destination and access preference. The step-free and low-slope profiles filter paths using different limits. A standard walking profile provides another way to explore the same network. The map highlights the recommended route, while the directions list shows individual segments with distance, slope and width.

The scenario controls simulate a normal day, a lift outage, a rain detour and path works. A visitor can also report a closure, reopen a path and export the current conditions as JSON. These reports remain in the browser. They do not update a shared campus service.

## The routing decision

The implementation represents intersections and destinations as nodes and paths as links. Each link has a distance, slope and width, with flags for steps and lifts where relevant. The planner filters out links that violate the selected preferences or are closed. It then uses Dijkstra’s algorithm with an estimated travel-time cost to find a route through the remaining network.

The useful insight during development was that a route can be feasible while its change remains confusing. A new line on a map alone does not explain why the familiar route disappeared. AccessAtlas therefore compares the active conditions with the normal preferred route and identifies closed links on that route. It can also find another feasible path by excluding links from the recommended route. Some journeys have no alternative, and the interface handles that case.

## Hosting and cost

The application is a static site built with HTML, CSS and JavaScript. Its build script creates a directory of deployable files and the repository includes AWS Amplify Hosting configuration. The local prototype needs no cloud resources. The AWS Amplify pricing page describes a Basic plan with a zero monthly price and usage limits. Hosting eligibility and usage should be checked in the actual account before deployment. No cloud bill has been measured for this prototype. Build usage, requests and data transfer can affect the applicable limits.

The AWS Amplify deployment guide is a useful reference for understanding the available deployment paths and what to verify before sharing a public URL. The pricing page is also worth checking when planning a demo that judges may visit repeatedly.

## What comes next

The campus map and travel times are synthetic. The profiles are examples and do not certify a path as accessible. A real deployment would need surveyed paths, reliable closure updates and testing with disabled travelers. I would begin that work by asking campus accessibility staff and students which information they need at decision points, then checking whether the explanations help them choose a route.

For this prototype, the next measurement would compare the time needed to identify a feasible detour with and without the explanation. That study has not been conducted yet. The current demo makes the routing behavior visible so the question can be tested with real users.

## References

- [AWS Amplify deployment guide](https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html)
- [AWS Amplify pricing](https://aws.amazon.com/amplify/pricing/)

This is a draft for the participant to review. Add your own actual learning and deployment cost after completing the AWS setup.
