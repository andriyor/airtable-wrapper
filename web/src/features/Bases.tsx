import { Alert, Anchor, Button, Paper, Select, Text, Title } from "@mantine/core";
import { IconAlertCircle, IconArrowDown, IconCircleCheck } from "@tabler/icons-react";
import { useState } from "react";

import { BASE_URL } from "@/api";
import type { BasePublicWithTables } from "@/client";

export type MoveSelection = {
  sourceBaseId: string | null;
  sourceTableId: string | null;
  destinationBaseId: string | null;
};

type Result =
  | { ok: true; tableName: string; baseName: string; url: string }
  | { ok: false; message: string };

type Props = {
  bases: BasePublicWithTables[];
  selection: MoveSelection;
  onChange: (selection: MoveSelection) => void;
  onMoved: () => Promise<unknown>;
};

const errorMessage = async (res: Response) => {
  try {
    const body = await res.json();
    if (typeof body.detail === "string") return body.detail;
  } catch {
    // not JSON, fall through
  }
  return `Request failed (${res.status} ${res.statusText})`;
};

export const Bases = ({ bases, selection, onChange, onMoved }: Props) => {
  const [moving, setMoving] = useState(false);
  const [result, setResult] = useState<Result>();

  const sourceBase = bases.find((b) => String(b.id) === selection.sourceBaseId);
  const sourceTable = sourceBase?.tables.find((t) => String(t.id) === selection.sourceTableId);
  const destinationBase = bases.find((b) => String(b.id) === selection.destinationBaseId);
  const ready = Boolean(sourceBase && sourceTable && destinationBase);

  const baseOptions = bases.map((b) => ({ value: String(b.id), label: b.name }));

  const update = (patch: Partial<MoveSelection>) => {
    setResult(undefined);
    onChange({ ...selection, ...patch });
  };

  const move = async () => {
    if (!sourceBase || !sourceTable || !destinationBase) return;
    setMoving(true);
    setResult(undefined);
    try {
      const res = await fetch(`${BASE_URL}/change`, {
        headers: { "Content-Type": "application/json" },
        method: "POST",
        body: JSON.stringify({
          sourceBaseAirtableId: sourceBase.baseId,
          sourceTableId: sourceTable.id,
          sourceTableName: sourceTable.name,
          destinationBaseId: destinationBase.id,
          destinationBaseAirtableId: destinationBase.baseId,
        }),
      });
      if (!res.ok) {
        setResult({ ok: false, message: await errorMessage(res) });
        return;
      }
      const { tableId } = await res.json();
      setResult({
        ok: true,
        tableName: sourceTable.name,
        baseName: destinationBase.name,
        url: `https://airtable.com/${destinationBase.baseId}/${tableId}`,
      });
      await onMoved();
    } catch {
      setResult({ ok: false, message: "Could not reach the server." });
    } finally {
      setMoving(false);
    }
  };

  return (
    <Paper withBorder radius="md" p="lg" component="section" aria-label="Move a table" className="md:sticky md:top-6">
      <Title order={4}>Move a table</Title>
      <Text size="sm" c="dimmed" mb="md">
        Copies the table and its records into another base.
      </Text>

      <div className="flex flex-col gap-3">
        <Select
          searchable
          label="From base"
          placeholder="Pick a base"
          nothingFoundMessage="No bases found"
          data={baseOptions}
          value={selection.sourceBaseId}
          onChange={(value) => update({ sourceBaseId: value, sourceTableId: null })}
          disabled={moving}
        />

        <Select
          searchable
          label="Table"
          placeholder={sourceBase ? "Pick a table" : "Pick a base first"}
          nothingFoundMessage="No tables found"
          data={(sourceBase?.tables ?? []).map((t) => ({ value: String(t.id), label: t.name }))}
          value={selection.sourceTableId}
          onChange={(value) => update({ sourceTableId: value })}
          disabled={!sourceBase || moving}
        />

        <IconArrowDown size={18} className="mx-auto opacity-50" aria-hidden />

        <Select
          searchable
          label="To base"
          placeholder="Pick a destination base"
          nothingFoundMessage="No bases found"
          data={baseOptions.filter((o) => o.value !== selection.sourceBaseId)}
          value={selection.destinationBaseId}
          onChange={(value) => update({ destinationBaseId: value })}
          disabled={moving}
        />

        <Button onClick={move} disabled={!ready} loading={moving} fullWidth mt="xs">
          {ready ? `Move “${sourceTable!.name}”` : "Move table"}
        </Button>

        {moving && (
          <Text size="xs" c="dimmed" ta="center">
            Copying records, this can take a while for large tables…
          </Text>
        )}

        {result?.ok === true && (
          <Alert color="green" icon={<IconCircleCheck size={18} />} title="Table copied">
            “{result.tableName}” is now in {result.baseName}.{" "}
            <Anchor href={result.url} target="_blank" rel="noopener noreferrer" size="sm">
              Open it
            </Anchor>
            . The original stays in its old base: delete it in Airtable once you've checked the copy.
          </Alert>
        )}

        {result?.ok === false && (
          <Alert color="red" icon={<IconAlertCircle size={18} />} title="Move failed">
            {result.message}
          </Alert>
        )}
      </div>
    </Paper>
  );
};
