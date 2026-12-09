import { Button, Text, Tooltip } from "@mantine/core";
import { IconRefresh } from "@tabler/icons-react";
import { useState } from "react";

import { BASE_URL } from "@/api";

export const Refetch = ({ onDone }: { onDone: () => Promise<unknown> }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const refetch = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`${BASE_URL}/refetch`, { method: "POST" });
      if (!res.ok) throw new Error(res.statusText);
      await onDone();
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      {error && (
        <Text size="sm" c="red" role="alert">
          Sync failed. Check the Airtable API key.
        </Text>
      )}
      <Tooltip label="Reload all bases and tables from Airtable">
        <Button variant="light" leftSection={<IconRefresh size={16} />} loading={loading} onClick={refetch}>
          Sync from Airtable
        </Button>
      </Tooltip>
    </div>
  );
};
