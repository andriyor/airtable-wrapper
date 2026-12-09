import { ActionIcon, Button, CloseButton, Loader, Paper, ScrollArea, Text, TextInput, Tooltip } from "@mantine/core";
import { IconExternalLink, IconSearch } from "@tabler/icons-react";
import { matchSorter } from "match-sorter";
import { useState } from "react";

import type { TablePublicWithBase } from "@/client";

type Props = {
  tables: TablePublicWithBase[];
  loading: boolean;
  onMove: (table: TablePublicWithBase) => void;
};

export const Tables = ({ tables, loading, onMove }: Props) => {
  const [query, setQuery] = useState("");

  const filtered = matchSorter(tables, query, { keys: ["name", "base.name"] });

  return (
    <section aria-label="Tables" className="flex min-w-0 flex-col gap-3">
      <TextInput
        value={query}
        onChange={(event) => setQuery(event.currentTarget.value)}
        placeholder="Search tables or bases"
        aria-label="Search tables or bases"
        leftSection={<IconSearch size={16} />}
        rightSection={query && <CloseButton aria-label="Clear search" onClick={() => setQuery("")} />}
      />

      <Text size="xs" c="dimmed">
        {query ? `${filtered.length} of ${tables.length} tables` : `${tables.length} tables`}
      </Text>

      <ScrollArea.Autosize mah="calc(100vh - 220px)" type="auto" offsetScrollbars>
        {loading && tables.length === 0 ? (
          <div className="flex justify-center p-8">
            <Loader size="sm" />
          </div>
        ) : filtered.length === 0 ? (
          <Paper withBorder p="lg" radius="md">
            <Text c="dimmed" ta="center" size="sm">
              {tables.length === 0
                ? "No tables yet. Use “Sync from Airtable” to load them."
                : `No tables match “${query}”.`}
            </Text>
          </Paper>
        ) : (
          <ul className="flex flex-col gap-2">
            {filtered.map((table) => (
              <li key={table.id}>
                <Paper withBorder radius="md" px="md" py="sm">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <Text fw={500} truncate>
                        {table.name}
                      </Text>
                      <Text size="sm" c="dimmed" truncate>
                        {table.base.name}
                      </Text>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button variant="subtle" size="xs" onClick={() => onMove(table)}>
                        Move…
                      </Button>
                      <Tooltip label="Open in Airtable">
                        <ActionIcon
                          component="a"
                          href={`https://airtable.com/${table.base.baseId}/${table.tableId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          variant="subtle"
                          color="gray"
                          aria-label={`Open ${table.name} in Airtable`}
                        >
                          <IconExternalLink size={16} />
                        </ActionIcon>
                      </Tooltip>
                    </div>
                  </div>
                </Paper>
              </li>
            ))}
          </ul>
        )}
      </ScrollArea.Autosize>
    </section>
  );
};
