import { createTheme, MantineProvider, Text, Title, type MantineColorsTuple } from "@mantine/core";
import { useState } from "react";

import "@mantine/core/styles/baseline.css";
import "@mantine/core/styles/default-css-variables.css";
import "@mantine/core/styles/global.css";

// https://mantine.dev/styles/css-files-list/
import "@mantine/core/styles/ScrollArea.css";
import "@mantine/core/styles/UnstyledButton.css";
import "@mantine/core/styles/VisuallyHidden.css";
import "@mantine/core/styles/Paper.css";
import "@mantine/core/styles/Popover.css";
import "@mantine/core/styles/CloseButton.css";
import "@mantine/core/styles/Group.css";
import "@mantine/core/styles/Loader.css";
import "@mantine/core/styles/Overlay.css";
import "@mantine/core/styles/ModalBase.css";
import "@mantine/core/styles/Input.css";
import "@mantine/core/styles/InlineInput.css";
import "@mantine/core/styles/Flex.css";
import "@mantine/core/styles/FloatingIndicator.css";
import "@mantine/core/styles/ActionIcon.css";
import "@mantine/core/styles/Tooltip.css";

import "@mantine/core/styles/Button.css";
import "@mantine/core/styles/Card.css";
import "@mantine/core/styles/List.css";
import "@mantine/core/styles/Combobox.css";
import "@mantine/core/styles/Alert.css";
import "@mantine/core/styles/Anchor.css";
import "@mantine/core/styles/Badge.css";
import "@mantine/core/styles/Text.css";
import "@mantine/core/styles/Title.css";

import "./App.css";
import { useAPI } from "@/api";
import type { BasePublicWithTables, TablePublicWithBase } from "@/client";
import { Bases, type MoveSelection } from "./features/Bases";
import { ColorSchemeToggle } from "./features/ColorSchemeToggle";
import { Refetch } from "./features/Refetch";
import { Tables } from "./features/Tables";

// GitHub "Dark dimmed" palette: 0 text, 2 muted text, 4 border, 5 hover, 6 input, 7 canvas, 8 page
const githubDark: MantineColorsTuple = [
  "#adbac7",
  "#909dab",
  "#768390",
  "#636e7b",
  "#444c56",
  "#373e47",
  "#2d333b",
  "#22272e",
  "#1c2128",
  "#1c2128",
];

// Primer blues placed by the role Mantine reads them for (not a monotonic scale):
// 3 dark-mode light/subtle text, 6/7 light primary + hover, 8/9 dark primary + hover
const githubBlue: MantineColorsTuple = [
  "#ddf4ff",
  "#b6e3ff",
  "#80ccff",
  "#539bf5",
  "#4184e4",
  "#388bfd",
  "#0969da",
  "#0550ae",
  "#316dca",
  "#255ab2",
];

const theme = createTheme({
  colors: { dark: githubDark, github: githubBlue },
  primaryColor: "github",
  primaryShade: { light: 6, dark: 8 },
  defaultRadius: "md",
  cursorType: "pointer",
  headings: { fontWeight: "650" },
});

const EMPTY_SELECTION: MoveSelection = { sourceBaseId: null, sourceTableId: null, destinationBaseId: null };

function App() {
  const bases = useAPI<BasePublicWithTables[]>("/bases", []);
  const tables = useAPI<TablePublicWithBase[]>("/tables", []);
  const [selection, setSelection] = useState<MoveSelection>(EMPTY_SELECTION);

  const reload = () => Promise.all([bases.refetch(), tables.refetch()]);

  return (
    <MantineProvider theme={theme} defaultColorScheme="auto">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/favicon.svg" alt="" width={40} height={40} />
            <div>
              <Title order={2}>Airtable wrapper</Title>
              <Text size="sm" c="dimmed">
                {tables.data.length} tables in {bases.data.length} bases
              </Text>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Refetch onDone={reload} />
            <ColorSchemeToggle />
          </div>
        </header>

        <main className="grid items-start gap-6 md:grid-cols-[1fr_360px]">
          <Tables
            tables={tables.data}
            loading={tables.loading}
            onMove={(table) =>
              setSelection({
                sourceBaseId: table.baseId != null ? String(table.baseId) : null,
                sourceTableId: String(table.id),
                destinationBaseId: null,
              })
            }
          />
          <Bases
            bases={bases.data}
            selection={selection}
            onChange={setSelection}
            onMoved={() => {
              setSelection(EMPTY_SELECTION);
              return reload();
            }}
          />
        </main>
      </div>
    </MantineProvider>
  );
}

export default App;
