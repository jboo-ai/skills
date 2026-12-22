# WebMCP tools

AI agents in the browser use your app through tools it declares, instead of clicking through its pages. Jboo's runner shows which tools the app has and which one is running.

| | |
| --- | --- |
| **You add** | A few lines of code in your page |
| **Works in** | Desktop app, Web version, Your own site |
| **Needs first** | [`listing`](listing.md) |
| **People are asked to allow** | Nothing |
| **Shortest version** | `Jboo.registerWebMcpTools([{ name, description, inputSchema, execute, annotations: { readOnlyHint: true } }], { signal });` |

Reference, for a fact this file leaves open: https://jboo.ca/docs/webmcp.md

---

Task: let AI agents in the browser use this app through tools it declares (WebMCP, document.modelContext), so an agent calls the app's own functions instead of clicking through its pages. Jboo's runner shows the tools the app declared and which one is running. WebMCP is experimental and only some browsers have it: everything here is an addition, and the app must work the same without it.

1. Agree with the developer which actions are worth a tool: what a person does through the interface that an agent could do for them (search and filter, open a view, read the current state, fill in a form). Name each in snake_case with a one-sentence description an agent can act on, and an inputSchema (JSON Schema, type "object", additionalProperties false). Return plain JSON.
2. Register them where the view that offers them is set up, with the SDK tag the app already loads (<script src="https://app.jboo.ca/sdk/jboo-app.js" data-app="YOUR-APP-ID" data-navigation="manual" referrerpolicy="no-referrer"></script>): const tools = Jboo.registerWebMcpTools([{ name, description, inputSchema, annotations, execute(input, { signal }) { ... } }], { signal }). It calls document.modelContext.registerTool for each tool, tells the browser when they are ready, reports them to Jboo's runner, and does nothing where the browser has no WebMCP (tools.supported is false). await tools.ready when something waits on them.
3. Take them away when the view goes: abort the signal you passed, or call tools.dispose(). A single-page app registers per route, so an agent never sees a tool for a page that is not open.
4. Mark every tool that changes nothing with annotations: { readOnlyHint: true }, and only those. A tool that changes data does it as the person, through the app's normal code and the same server checks: no tool skips a sign-in, an entitlement or a payment, and anything destructive or costly asks the person to confirm in the page first.
5. Jboo (https://app.jboo.ca) is allowed to see the tools across its frame already. Add exposedTo: ['https://…'] only for another page of the developer's that frames the app; WebMCP accepts only https origins (and http on localhost). A page that registers tools with document.modelContext itself can still tell Jboo's runner about them with Jboo.reportWebMcpTools({ supported, tools: [{ name, description, readOnly }], activeTool }), and tools: [] when they go.

When you are done, check each of these and say how you checked it:
- [ ] In a browser without document.modelContext the app works as before and nothing is thrown.
- [ ] Opened in Jboo on the desktop or the web, the runner lists the tools, with read-only marked on exactly the tools that change nothing.
- [ ] Leaving a view removes its tools (the runner list updates).
- [ ] A tool that changes data is refused by the server when the person could not do it by hand.
