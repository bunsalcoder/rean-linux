"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type SimulatedServer = {
  name: string;
  role: string;
  environment: string;
  status: "running" | "stopped";
};

const INITIAL_SERVERS: readonly SimulatedServer[] = [
  {
    name: "web-01",
    role: "web",
    environment: "production",
    status: "running",
  },
  {
    name: "web-02",
    role: "web",
    environment: "production",
    status: "running",
  },
  {
    name: "db-01",
    role: "database",
    environment: "production",
    status: "stopped",
  },
];

const HOSTNAME_PATTERN = /^[a-z][a-z0-9-]{0,23}$/;

function inspectServer(server: SimulatedServer): string[] {
  return [
    `inspect_server "${server.name}"`,
    `  Server: ${server.name}`,
    `  Role: ${server.role}`,
    `  Environment: ${server.environment}`,
    `  Status: ${server.status}`,
    "  Simulated return status: 0",
  ];
}

export function AdvancedBashFunctionArrayLab() {
  const [servers, setServers] = useState<SimulatedServer[]>(() => [
    ...INITIAL_SERVERS,
  ]);
  const [selectedName, setSelectedName] = useState(INITIAL_SERVERS[0]!.name);
  const [newName, setNewName] = useState("");
  const [output, setOutput] = useState<string[]>([
    "Select a server, then call the simulated inspection function.",
  ]);
  const [message, setMessage] = useState<string | null>(null);

  const selected = useMemo(
    () => servers.find((server) => server.name === selectedName) ?? servers[0],
    [servers, selectedName],
  );

  function inspectSelected() {
    if (!selected) {
      setOutput(["No server is selected."]);
      return;
    }
    setOutput(inspectServer(selected));
    setMessage(
      "inspect_server printed details (output) and finished with status 0 (success). Those are different results.",
    );
  }

  function iterateAll() {
    const lines = [
      'for server in "${servers[@]}"; do',
      '  inspect_server "$server"',
      "done",
      "",
    ];
    for (const server of servers) {
      lines.push(...inspectServer(server), "");
    }
    lines.push(`Processed ${servers.length} fictional servers.`);
    setOutput(lines);
    setMessage(
      'A quoted "${servers[@]}" loop visits each array element and reuses the same inspection function.',
    );
  }

  function addServer() {
    const name = newName.trim().toLowerCase();
    if (!HOSTNAME_PATTERN.test(name)) {
      setMessage(
        "Use a fictional hostname such as cache-01 (letters, numbers, hyphens).",
      );
      return;
    }
    if (servers.some((server) => server.name === name)) {
      setMessage(`${name} is already in the in-memory inventory.`);
      return;
    }
    const next: SimulatedServer = {
      name,
      role: "app",
      environment: "lab",
      status: "running",
    };
    setServers((prev) => [...prev, next]);
    setSelectedName(name);
    setNewName("");
    setOutput([
      `servers+=("${name}")`,
      `Array length is now ${servers.length + 1}.`,
      "The new server exists only in this lab memory.",
    ]);
    setMessage(`${name} was added to the fictional inventory.`);
  }

  function resetLab() {
    setServers([...INITIAL_SERVERS]);
    setSelectedName(INITIAL_SERVERS[0]!.name);
    setNewName("");
    setOutput([
      "Select a server, then call the simulated inspection function.",
    ]);
    setMessage(null);
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Function and array lab
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Work with a fictional server inventory. Functions inspect one server;
          arrays hold the full list. Nothing queries a real host.
        </p>
      </div>

      <div className="border-border space-y-4 rounded-lg border p-4 sm:p-5">
        <div className="space-y-2">
          <p className="text-foreground text-sm font-medium">
            Inventory ({servers.length} servers)
          </p>
          <div
            className="flex flex-wrap gap-2"
            role="listbox"
            aria-label="Fictional servers"
          >
            {servers.map((server, index) => {
              const isSelected = server.name === selected?.name;
              return (
                <Button
                  key={server.name}
                  type="button"
                  size="sm"
                  role="option"
                  aria-selected={isSelected}
                  variant={isSelected ? "default" : "outline"}
                  onClick={() => setSelectedName(server.name)}
                >
                  <span className="font-mono text-[0.7rem] opacity-80">
                    [{index}]
                  </span>{" "}
                  {server.name}
                </Button>
              );
            })}
          </div>
        </div>

        {selected ? (
          <p className="text-muted-foreground text-sm">
            Selected:{" "}
            <span className="text-foreground font-mono">{selected.name}</span> ·{" "}
            {selected.role} · {selected.environment} · {selected.status}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={inspectSelected}>
            Call inspect_server
          </Button>
          <Button type="button" variant="outline" onClick={iterateAll}>
            Iterate full list
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div className="space-y-2">
            <label
              htmlFor="advanced-bash-new-server"
              className="text-foreground text-sm font-medium"
            >
              Add a fictional server
            </label>
            <Input
              id="advanced-bash-new-server"
              value={newName}
              maxLength={24}
              autoComplete="off"
              spellCheck={false}
              placeholder="cache-01"
              onChange={(event) => setNewName(event.target.value)}
            />
          </div>
          <Button type="button" variant="outline" onClick={addServer}>
            Add to array
          </Button>
        </div>

        <pre
          className={cn(
            "bg-code text-code-foreground overflow-x-auto rounded-lg p-4 font-mono text-sm leading-relaxed",
          )}
          aria-live="polite"
        >
          {output.join("\n")}
        </pre>

        {message ? (
          <p className="text-muted-foreground text-sm leading-relaxed">
            {message}
          </p>
        ) : null}

        <Button type="button" variant="outline" onClick={resetLab}>
          Reset exercise
        </Button>
      </div>

      <Callout title="Functions and arrays together">
        <p>
          Store the server list in an array, then call one inspection function
          for each element. Adding a server grows the array; the loop and
          function stay the same. That is how reusable automation scales.
        </p>
      </Callout>
    </div>
  );
}
